import 'server-only';
import { createHash } from 'node:crypto';

export function getMissingCloudinaryVars(): string[] {
  const required = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'] as const;
  return required.filter((key) => !process.env[key]);
}

export function isCloudinaryConfigured(): boolean {
  return getMissingCloudinaryVars().length === 0;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateUploadFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF.';
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return 'File size must be between 1 byte and 5 MB.';
  }
  return null;
}

/** Verify actual binary magic bytes so spoofed MIME headers are rejected. */
export async function validateImageMagicBytes(file: File): Promise<string | null> {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  const isAvif =
    bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
  if (!isJpeg && !isPng && !isWebp && !isAvif) {
    return 'File content does not match a valid JPEG, PNG, WebP, or AVIF image.';
  }
  return null;
}

export async function uploadImageToCloudinary(file: File, folder = 'salt-story-studio'): Promise<{
  publicId: string;
  url: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
}> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const sigBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash('sha1').update(sigBase).digest('hex');

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body: form,
  });

  if (!response.ok) {
    throw new Error(`Cloudinary upload failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as {
    public_id: string;
    url: string;
    secure_url: string;
    format: string;
    width: number;
    height: number;
  };

  return {
    publicId: data.public_id,
    url: data.url,
    secureUrl: data.secure_url,
    format: data.format,
    width: data.width,
    height: data.height,
  };
}

export async function destroyCloudinaryImage(publicId: string): Promise<void> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const sigBase = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash('sha1').update(sigBase).digest('hex');

  const form = new FormData();
  form.append('public_id', publicId);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`, {
    method: 'POST',
    body: form,
  });

  if (!response.ok) {
    throw new Error(`Cloudinary destroy failed with HTTP ${response.status}.`);
  }
  const result = (await response.json()) as { result?: string };
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error(`Cloudinary destroy returned unexpected result: ${result.result ?? 'unknown'}.`);
  }
}
