import type mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireAdminSession, verifySameOrigin } from '@/lib/auth';
import {
  isPlainObject,
  sanitizeArticlePayload,
  sanitizeFaqPayload,
  sanitizeProjectPayload,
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
  services: { model: ServiceModel, sort: { displayOrder: 1 as const } },
  projects: { model: ProjectModel, sort: { displayOrder: 1 as const } },
  articles: { model: ArticleModel, sort: { displayOrder: 1 as const } },
  team_members: { model: TeamMemberModel, sort: { displayOrder: 1 as const } },
  industries: { model: IndustryModel, sort: { displayOrder: 1 as const } },
  faqs: { model: FaqModel, sort: { displayOrder: 1 as const } },
  site_settings: { model: SiteSettingsModel, sort: { key: 1 as const } },
  media: { model: MediaModel, sort: { createdAt: -1 as const } },
} as const;

type AllowedCollection = keyof typeof MODEL_MAP;

function isAllowed(name: string): name is AllowedCollection {
  return name in MODEL_MAP;
}

export async function GET(_request: Request, context: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  const { collection } = await context.params;
  if (!isAllowed(collection)) {
    return NextResponse.json({ ok: false, error: 'Unsupported collection.' }, { status: 404 });
  }
  try {
    await connectToDatabase();
    const entry = MODEL_MAP[collection];
    const model = entry.model as unknown as mongoose.Model<Record<string, unknown>>;
    const items = await model.find({}).sort(entry.sort).lean().exec();
    return NextResponse.json({ ok: true, data: items }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(`[admin:${collection}:list]`, error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Failed to load collection.' }, { status: 503 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  const { collection } = await context.params;
  if (!isAllowed(collection)) {
    return NextResponse.json({ ok: false, error: 'Unsupported collection.' }, { status: 404 });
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

  let sanitized: Record<string, unknown> | string;
  if (collection === 'projects') sanitized = sanitizeProjectPayload(body, true);
  else if (collection === 'articles') sanitized = sanitizeArticlePayload(body, true);
  else if (collection === 'faqs') sanitized = sanitizeFaqPayload(body, true);
  else if (collection === 'team_members') sanitized = sanitizeTeamMemberPayload(body, true);
  else {
    return NextResponse.json({ ok: false, error: `Creation is not enabled for ${collection}.` }, { status: 405 });
  }

  if (typeof sanitized === 'string') {
    return NextResponse.json({ ok: false, error: sanitized }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const entry = MODEL_MAP[collection];
    const model = entry.model as unknown as mongoose.Model<Record<string, unknown>>;
    const created = await model.create(sanitized);
    return NextResponse.json({ ok: true, data: created }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code === 11000) {
      return NextResponse.json({ ok: false, error: 'A record with that slug or ID already exists.' }, { status: 409 });
    }
    console.error(`[admin:${collection}:create]`, error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Failed to create record.' }, { status: 503 });
  }
}
