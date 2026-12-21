import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { hasAdminRole, requireAdminSession, verifySameOrigin } from '@/lib/auth';
import { destroyCloudinaryImage, isCloudinaryConfigured } from '@/lib/cloudinary';
import {
  isPlainObject,
  sanitizeArticlePayload,
  sanitizeFaqPayload,
  sanitizeIndustryPayload,
  sanitizeProjectPayload,
  sanitizeServicePatch,
  sanitizeSiteSettingsPatch,
  sanitizeTeamMemberPayload,
} from '@/lib/admin-validation';
import { connectToDatabase } from '@/lib/db';
import {
  ArticleModel,
  FaqModel,
  IndustryModel,
  MediaModel,
  ProjectModel,
  ServiceModel,
  SiteSettingsModel,
  TeamMemberModel,
} from '@/models';

export const dynamic = 'force-dynamic';

const MODEL_MAP = {
  services: ServiceModel,
  projects: ProjectModel,
  articles: ArticleModel,
  team_members: TeamMemberModel,
  industries: IndustryModel,
  faqs: FaqModel,
  site_settings: SiteSettingsModel,
  media: MediaModel,
} as const;

type AllowedCollection = keyof typeof MODEL_MAP;

function isAllowed(name: string): name is AllowedCollection {
  return name in MODEL_MAP;
}

export async function PATCH(request: Request, context: { params: Promise<{ collection: string; id: string }> }) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  const { collection, id } = await context.params;
  if (!isAllowed(collection)) {
    return NextResponse.json({ ok: false, error: 'Unsupported collection.' }, { status: 404 });
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: 'Invalid record identifier.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 });
  }
  if (!isPlainObject(body)) {
    return NextResponse.json({ ok: false, error: 'Invalid payload object.' }, { status: 400 });
  }

  let patch: Record<string, unknown> | string;
  if (collection === 'services') patch = sanitizeServicePatch(body);
  else if (collection === 'projects') patch = sanitizeProjectPayload(body, false);
  else if (collection === 'articles') patch = sanitizeArticlePayload(body, false);
  else if (collection === 'faqs') patch = sanitizeFaqPayload(body, false);
  else if (collection === 'team_members') patch = sanitizeTeamMemberPayload(body, false);
  else if (collection === 'industries') patch = sanitizeIndustryPayload(body);
  else if (collection === 'site_settings') {
    if (!hasAdminRole(auth.session, ['super_admin', 'admin'])) {
      return NextResponse.json({ ok: false, error: 'Insufficient role permissions for site settings.' }, { status: 403 });
    }
    patch = sanitizeSiteSettingsPatch(body);
  }
  else return NextResponse.json({ ok: false, error: 'Editing media records directly is disabled.' }, { status: 405 });

  if (typeof patch === 'string') {
    return NextResponse.json({ ok: false, error: patch }, { status: 400 });
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: false, error: 'No valid updatable fields supplied.' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const model = MODEL_MAP[collection] as unknown as mongoose.Model<Record<string, unknown>>;
    const updated = await model.findByIdAndUpdate(id, { $set: patch }, { new: true, runValidators: true }).lean().exec();
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Record not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: updated }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(`[admin:${collection}:update]`, error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Failed to update record.' }, { status: 503 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ collection: string; id: string }> }) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  if (!hasAdminRole(auth.session, ['super_admin', 'admin'])) {
    return NextResponse.json({ ok: false, error: 'Only admins may delete records.' }, { status: 403 });
  }
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  const { collection, id } = await context.params;
  if (!isAllowed(collection) || collection === 'site_settings' || collection === 'services') {
    return NextResponse.json({ ok: false, error: 'Delete is not permitted for this collection.' }, { status: 405 });
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ ok: false, error: 'Invalid record identifier.' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    if (collection === 'media') {
      const mediaDoc = await MediaModel.findById(id).lean().exec();
      if (!mediaDoc) {
        return NextResponse.json({ ok: false, error: 'Record not found.' }, { status: 404 });
      }
      const urls = [mediaDoc.url, mediaDoc.secureUrl].filter((u): u is string => Boolean(u));
      const publicId = mediaDoc.publicId;
      const [projectRef, articleRef, teamRef] = await Promise.all([
        ProjectModel.findOne({
          $or: [
            ...(publicId ? [{ 'gallery.cloudinaryPublicId': publicId }] : []),
            { 'gallery.src': { $in: urls } },
          ],
        }).select('slug').lean().exec(),
        ArticleModel.findOne({
          $or: [
            ...(publicId ? [{ 'coverImage.cloudinaryPublicId': publicId }] : []),
            { 'coverImage.url': { $in: urls } },
          ],
        }).select('slug').lean().exec(),
        TeamMemberModel.findOne({
          $or: [
            ...(publicId ? [{ cloudinaryPublicId: publicId }] : []),
            { portraitUrl: { $in: urls } },
          ],
        }).select('memberId').lean().exec(),
      ]);
      const refs: string[] = [];
      if (projectRef) refs.push(`project:${projectRef.slug}`);
      if (articleRef) refs.push(`article:${articleRef.slug}`);
      if (teamRef) refs.push(`team_member:${teamRef.memberId}`);
      if (refs.length > 0) {
        return NextResponse.json(
          { ok: false, error: `Cannot delete media asset referenced by ${refs.join(', ')}.`, referencedBy: refs },
          { status: 409, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      if (mediaDoc.source === 'cloudinary' && publicId) {
        if (!isCloudinaryConfigured()) {
          return NextResponse.json({ ok: false, error: 'Cloudinary is not configured to destroy this asset.' }, { status: 503 });
        }
        await destroyCloudinaryImage(publicId);
      }
      await MediaModel.findByIdAndDelete(id).exec();
      return NextResponse.json({ ok: true, deletedId: id, destroyedRemote: mediaDoc.source === 'cloudinary' }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
    }

    const model = MODEL_MAP[collection] as unknown as mongoose.Model<Record<string, unknown>>;
    const deleted = await model.findByIdAndDelete(id).lean().exec();
    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Record not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, deletedId: id }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(`[admin:${collection}:delete]`, error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Failed to delete record.' }, { status: 503 });
  }
}
