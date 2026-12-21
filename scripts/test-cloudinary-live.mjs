import mongoose from 'mongoose';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const base = process.env.TEST_BASE_URL || 'http://localhost:3112';
const origin = new URL(base).origin;
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'salt_story_studio';

if (!uri || !process.env.AUTH_SECRET || !process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.error('Missing required env vars (MONGODB_URI, AUTH_SECRET, CLOUDINARY_*).');
  process.exit(1);
}

// Valid minimal 1x1 PNG binary (89 50 4E 47 header)
const VALID_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const failures = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };

const testEmail = 'ephemeral-k3-admin@saltstorystudio.local';
const testPass = randomBytes(18).toString('base64url');
const testArticleSlug = `k3-live-article-${Date.now()}`;
const testProjectSlug = `k3-live-project-${Date.now()}`;
const testMemberName = `K3 Test Member ${Date.now()}`;

let uploadedMediaId = null;
let uploadedPublicId = null;
let createdArticleId = null;
let createdProjectId = null;
let createdMemberId = null;

async function hashPw(pw) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scrypt(pw, salt, 64);
  return `scrypt:${salt}:${buf.toString('hex')}`;
}

function extractCookie(res) {
  const m = (res.headers.get('set-cookie') || '').match(/sss_admin_session=([^;]+)/);
  return m ? `sss_admin_session=${m[1]}` : '';
}

await mongoose.connect(uri, { dbName, bufferCommands: false, serverSelectionTimeoutMS: 10000 });
const db = mongoose.connection.db;

try {
  // 1. Verify Cloudinary connectivity & credentials via ping
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const authHeader = `Basic ${Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64')}`;
  const pingRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/ping`, {
    headers: { Authorization: authHeader },
  });
  const pingBody = await pingRes.json().catch(() => ({}));
  assert(pingRes.status === 200 && pingBody.status === 'ok', `Cloudinary ping failed: HTTP ${pingRes.status} ${JSON.stringify(pingBody)}`);

  // Provision ephemeral test admin
  const now = new Date();
  await db.collection('admins').insertOne({
    email: testEmail,
    name: 'K3 Test Admin',
    passwordHash: await hashPw(testPass),
    role: 'super_admin',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  // 2. Unauthorized upload must be rejected (401)
  const unauthForm = new FormData();
  unauthForm.append('file', new Blob([VALID_PNG], { type: 'image/png' }), 'k3.png');
  const unauthRes = await fetch(`${base}/api/admin/media/upload`, { method: 'POST', headers: { Origin: origin }, body: unauthForm });
  assert(unauthRes.status === 401, `unauthorized upload expected 401, got ${unauthRes.status}`);

  // Login
  const loginRes = await fetch(`${base}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email: testEmail, password: testPass }),
  });
  assert(loginRes.status === 200, `admin login expected 200, got ${loginRes.status}`);
  const cookie = extractCookie(loginRes);

  // 3. Invalid file type rejected (400)
  const badTypeForm = new FormData();
  badTypeForm.append('file', new Blob(['hello'], { type: 'text/plain' }), 'evil.txt');
  const badTypeRes = await fetch(`${base}/api/admin/media/upload`, { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: badTypeForm });
  assert(badTypeRes.status === 400, `invalid MIME type expected 400, got ${badTypeRes.status}`);

  // 4. Spoofed magic bytes rejected (400)
  const spoofForm = new FormData();
  spoofForm.append('file', new Blob(['not actually a png file!'], { type: 'image/png' }), 'spoof.png');
  const spoofRes = await fetch(`${base}/api/admin/media/upload`, { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: spoofForm });
  assert(spoofRes.status === 400, `spoofed magic bytes expected 400, got ${spoofRes.status}`);

  // 5. Oversized file (>5 MB) rejected (400)
  const bigBuf = Buffer.alloc(5 * 1024 * 1024 + 1024, 0);
  VALID_PNG.copy(bigBuf, 0);
  const bigForm = new FormData();
  bigForm.append('file', new Blob([bigBuf], { type: 'image/png' }), 'huge.png');
  const bigRes = await fetch(`${base}/api/admin/media/upload`, { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: bigForm });
  assert(bigRes.status === 400, `oversized upload expected 400, got ${bigRes.status}`);

  // 6. Real authenticated image upload
  const goodForm = new FormData();
  goodForm.append('file', new Blob([VALID_PNG], { type: 'image/png' }), 'k3-smoke.png');
  goodForm.append('alt', 'K3 live verification pixel');
  goodForm.append('caption', 'Temporary integration test asset');
  const uploadRes = await fetch(`${base}/api/admin/media/upload`, { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: goodForm });
  const uploadBody = await uploadRes.json().catch(() => ({}));
  assert(uploadRes.status === 201 && uploadBody.ok && uploadBody.data?.secureUrl, `real upload failed: HTTP ${uploadRes.status} ${JSON.stringify(uploadBody)}`);

  uploadedMediaId = uploadBody.data?._id;
  uploadedPublicId = uploadBody.data?.publicId;
  const secureUrl = uploadBody.data?.secureUrl;

  // 7. Verify secure URL loads over HTTPS (200 image/png)
  if (secureUrl) {
    const imgRes = await fetch(secureUrl);
    assert(imgRes.status === 200 && (imgRes.headers.get('content-type') || '').startsWith('image/'), `secure URL failed: HTTP ${imgRes.status}`);
  }

  // 8. Verify MongoDB Atlas media metadata
  const dbMedia = await db.collection('media').findOne({ _id: new mongoose.Types.ObjectId(uploadedMediaId) });
  assert(Boolean(dbMedia && dbMedia.source === 'cloudinary' && dbMedia.publicId === uploadedPublicId), 'MongoDB media record missing or invalid');

  // 9. Attach media to Project, Team Member, and Article; publish Article & verify live SSR
  const projRes = await fetch(`${base}/api/admin/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
    body: JSON.stringify({
      title: 'K3 Media Project',
      slug: testProjectSlug,
      shortDescription: 'Temporary media ref test.',
      categories: ['Photography'],
      publicationStatus: 'draft',
      gallery: [{ id: 'k3-img', src: secureUrl, alt: 'K3 live verification pixel', caption: 'Test caption', aspect: 'square', tone: 'buttermilk', cloudinaryPublicId: uploadedPublicId }],
    }),
  });
  const projBody = await projRes.json();
  createdProjectId = projBody.data?._id;
  assert(projRes.status === 201 && Boolean(createdProjectId), 'project creation with media failed');

  const artRes = await fetch(`${base}/api/admin/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
    body: JSON.stringify({
      title: 'K3 Live Journal Test',
      slug: testArticleSlug,
      excerpt: 'Temporary article verifying Cloudinary image rendering.',
      body: 'Live integration paragraph verifying MongoDB and Cloudinary delivery.',
      publicationStatus: 'published',
      coverImage: { url: secureUrl, alt: 'K3 live verification pixel', caption: 'Live test cover', cloudinaryPublicId: uploadedPublicId },
    }),
  });
  const artBody = await artRes.json();
  createdArticleId = artBody.data?._id;
  assert(artRes.status === 201 && Boolean(createdArticleId), 'article creation with media failed');

  const teamRes = await fetch(`${base}/api/admin/team_members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
    body: JSON.stringify({
      name: testMemberName,
      role: 'Temporary QA Role',
      departmentId: 'branding-creative-design',
      portraitUrl: secureUrl,
      cloudinaryPublicId: uploadedPublicId,
      publicationStatus: 'draft',
    }),
  });
  const teamBody = await teamRes.json();
  createdMemberId = teamBody.data?._id;
  assert(teamRes.status === 201 && Boolean(createdMemberId), 'team member creation with media failed');

  // Verify live SSR rendering of published article + secure image URL
  const ssrRes = await fetch(`${base}/journal/${testArticleSlug}`);
  const ssrHtml = await ssrRes.text();
  assert(ssrRes.status === 200 && ssrHtml.includes(secureUrl), 'published article SSR missing Cloudinary image URL');

  // 10. Reference-protected media deletion MUST return 409 Conflict!
  const blockedDelRes = await fetch(`${base}/api/admin/media/${uploadedMediaId}`, {
    method: 'DELETE',
    headers: { Origin: origin, Cookie: cookie },
  });
  const blockedDelBody = await blockedDelRes.json().catch(() => ({}));
  assert(blockedDelRes.status === 409 && Array.isArray(blockedDelBody.referencedBy) && blockedDelBody.referencedBy.length === 3, `referenced media delete expected 409 with 3 refs, got ${blockedDelRes.status} ${JSON.stringify(blockedDelBody)}`);

  // 11. Remove temporary referencing records, then verify unreferenced delete destroys BOTH Cloudinary asset & MongoDB doc!
  await fetch(`${base}/api/admin/projects/${createdProjectId}`, { method: 'DELETE', headers: { Origin: origin, Cookie: cookie } });
  createdProjectId = null;
  await fetch(`${base}/api/admin/articles/${createdArticleId}`, { method: 'DELETE', headers: { Origin: origin, Cookie: cookie } });
  createdArticleId = null;
  await fetch(`${base}/api/admin/team_members/${createdMemberId}`, { method: 'DELETE', headers: { Origin: origin, Cookie: cookie } });
  createdMemberId = null;

  const delRes = await fetch(`${base}/api/admin/media/${uploadedMediaId}`, { method: 'DELETE', headers: { Origin: origin, Cookie: cookie } });
  const delBody = await delRes.json().catch(() => ({}));
  assert(delRes.status === 200 && delBody.destroyedRemote === true, `unreferenced media delete failed: HTTP ${delRes.status} ${JSON.stringify(delBody)}`);

  const stillInDb = await db.collection('media').findOne({ _id: new mongoose.Types.ObjectId(uploadedMediaId) });
  assert(!stillInDb, 'deleted media still exists in MongoDB');
  uploadedMediaId = null;
  uploadedPublicId = null;

  console.log(JSON.stringify({
    ok: failures.length === 0,
    base,
    pingStatus: pingRes.status,
    secureUrlLoaded: Boolean(secureUrl),
    referenceProtectionRefs: blockedDelBody.referencedBy,
    remoteAssetCleanedUp: delBody.destroyedRemote,
    failures,
  }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  if (createdProjectId) await db.collection('projects').deleteOne({ _id: new mongoose.Types.ObjectId(createdProjectId) });
  if (createdArticleId) await db.collection('articles').deleteOne({ _id: new mongoose.Types.ObjectId(createdArticleId) });
  if (createdMemberId) await db.collection('team_members').deleteOne({ _id: new mongoose.Types.ObjectId(createdMemberId) });
  if (uploadedMediaId) await db.collection('media').deleteOne({ _id: new mongoose.Types.ObjectId(uploadedMediaId) });
  await db.collection('admins').deleteMany({ email: testEmail });
  await mongoose.disconnect();
}
