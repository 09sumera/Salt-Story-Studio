import { NextResponse } from 'next/server';
import { requireAdminSession, verifySameOrigin } from '@/lib/auth';
import { getMissingCloudinaryVars, isCloudinaryConfigured, uploadImageToCloudinary, validateImageMagicBytes, validateUploadFile } from '@/lib/cloudinary';
import { cleanText } from '@/lib/admin-validation';
import { connectToDatabase } from '@/lib/db';
import { MediaModel } from '@/models/media';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Cloudinary is not configured. Missing server-only environment variables.',
        missingVars: getMissingCloudinaryVars(),
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid multipart form data.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: 'Image file is required.' }, { status: 400 });
  }
  const validationError = validateUploadFile(file);
  if (validationError) {
    return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
  }
  const magicError = await validateImageMagicBytes(file);
  if (magicError) {
    return NextResponse.json({ ok: false, error: magicError }, { status: 400 });
  }

  const alt = cleanText(formData.get('alt'), 200) || file.name.replace(/\.[^.]+$/, '');
  const caption = cleanText(formData.get('caption'), 240);

  try {
    const uploaded = await uploadImageToCloudinary(file);
    await connectToDatabase();
    const doc = await MediaModel.create({
      mediaId: `cld-${Date.now()}`,
      publicId: uploaded.publicId,
      url: uploaded.url,
      secureUrl: uploaded.secureUrl,
      resourceType: 'image',
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      alt,
      caption,
      folder: 'salt-story-studio',
      tags: ['admin-upload'],
      source: 'cloudinary',
      publicationStatus: 'published',
    });
    return NextResponse.json({ ok: true, data: doc }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[admin:media:upload]', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Upload failed.' }, { status: 502 });
  }
}
