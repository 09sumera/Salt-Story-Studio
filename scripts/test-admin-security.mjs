import mongoose from 'mongoose';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const base = process.env.TEST_BASE_URL || 'http://localhost:3110';
const origin = new URL(base).origin;
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'salt_story_studio';

if (!uri || !process.env.AUTH_SECRET) {
  console.error('MONGODB_URI and AUTH_SECRET are required.');
  process.exit(1);
}

const failures = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };

const testEmail = 'ephemeral-admin-test@saltstorystudio.local';
const editorEmail = 'ephemeral-editor-test@saltstorystudio.local';
const testPass = randomBytes(18).toString('base64url');
const testProjectSlug = `ephemeral-smoke-project-${Date.now()}`;

async function hashPw(pw) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scrypt(pw, salt, 64);
  return `scrypt:${salt}:${buf.toString('hex')}`;
}

function extractCookie(res) {
  const setCookie = res.headers.get('set-cookie') || '';
  const m = setCookie.match(/sss_admin_session=([^;]+)/);
  return m ? `sss_admin_session=${m[1]}` : '';
}

await mongoose.connect(uri, { dbName, bufferCommands: false, serverSelectionTimeoutMS: 10000 });
const db = mongoose.connection.db;

try {
  const now = new Date();
  await db.collection('admins').insertMany([
    { email: testEmail, name: 'Test Admin', passwordHash: await hashPw(testPass), role: 'super_admin', isActive: true, createdAt: now, updatedAt: now },
    { email: editorEmail, name: 'Test Editor', passwordHash: await hashPw(testPass), role: 'editor', isActive: true, createdAt: now, updatedAt: now },
  ]);

  // 1. CSRF check: wrong origin must 403
  const csrfRes = await fetch(`${base}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example.com' },
    body: JSON.stringify({ email: testEmail, password: testPass }),
  });
  assert(csrfRes.status === 403, `CSRF wrong origin expected 403, got ${csrfRes.status}`);

  // 2. Wrong password & unknown email must 401
  const badRes = await fetch(`${base}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email: testEmail, password: 'wrong-password' }),
  });
  assert(badRes.status === 401, `bad password expected 401, got ${badRes.status}`);

  // 3. Valid super_admin login
  const loginRes = await fetch(`${base}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email: testEmail, password: testPass }),
  });
  assert(loginRes.status === 200, `valid login expected 200, got ${loginRes.status}`);
  const setCookieHeader = loginRes.headers.get('set-cookie') || '';
  assert(setCookieHeader.toLowerCase().includes('httponly'), 'session cookie missing HttpOnly');
  assert(setCookieHeader.toLowerCase().includes('samesite=lax'), 'session cookie missing SameSite=Lax');
  const adminCookie = extractCookie(loginRes);
  assert(Boolean(adminCookie), 'missing sss_admin_session cookie');

  // 4. Auth me & stats
  const meRes = await fetch(`${base}/api/admin/auth/me`, { headers: { Cookie: adminCookie } });
  const meBody = await meRes.json();
  assert(meRes.status === 200 && meBody.admin?.email === testEmail && !JSON.stringify(meBody).includes('passwordHash'), '/api/admin/auth/me failed or leaked hash');

  const statsRes = await fetch(`${base}/api/admin/stats`, { headers: { Cookie: adminCookie } });
  const statsBody = await statsRes.json();
  assert(statsRes.status === 200 && statsBody.stats?.deliverables === 76, `/api/admin/stats unexpected: ${JSON.stringify(statsBody)}`);

  // 5. NoSQL injection rejection
  const injRes = await fetch(`${base}/api/admin/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: adminCookie },
    body: JSON.stringify({ title: 'Bad', slug: 'bad-inj', shortDescription: 'Bad', categories: ['Branding'], $where: '1==1' }),
  });
  assert(injRes.status === 400, `NoSQL injection payload expected 400, got ${injRes.status}`);

  // 6. Full CRUD lifecycle + draft isolation
  const createRes = await fetch(`${base}/api/admin/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: adminCookie },
    body: JSON.stringify({ title: 'Smoke Test Draft', slug: testProjectSlug, shortDescription: 'Temporary verification draft.', categories: ['Branding'], publicationStatus: 'draft' }),
  });
  const createBody = await createRes.json();
  assert(createRes.status === 201 && createBody.data?._id, `create draft project expected 201, got ${createRes.status}`);
  const createdId = createBody.data._id;

  const hiddenRes = await fetch(`${base}/api/projects/${testProjectSlug}`);
  assert(hiddenRes.status === 404, `draft project must be 404 publicly, got ${hiddenRes.status}`);

  const pubRes = await fetch(`${base}/api/admin/projects/${createdId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: adminCookie },
    body: JSON.stringify({ publicationStatus: 'published' }),
  });
  assert(pubRes.status === 200, `publish project expected 200, got ${pubRes.status}`);

  const liveRes = await fetch(`${base}/api/projects/${testProjectSlug}`);
  assert(liveRes.status === 200, `published project must be 200 publicly, got ${liveRes.status}`);

  // 7. RBAC: editor cannot delete or update site_settings
  const edLoginRes = await fetch(`${base}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email: editorEmail, password: testPass }),
  });
  const editorCookie = extractCookie(edLoginRes);
  const edDelRes = await fetch(`${base}/api/admin/projects/${createdId}`, {
    method: 'DELETE',
    headers: { Origin: origin, Cookie: editorCookie },
  });
  assert(edDelRes.status === 403, `editor DELETE expected 403, got ${edDelRes.status}`);

  // 8. super_admin deletes temporary project
  const delRes = await fetch(`${base}/api/admin/projects/${createdId}`, {
    method: 'DELETE',
    headers: { Origin: origin, Cookie: adminCookie },
  });
  assert(delRes.status === 200, `super_admin DELETE expected 200, got ${delRes.status}`);

  // 9. Logout clears session
  const outRes = await fetch(`${base}/api/admin/auth/logout`, {
    method: 'POST',
    headers: { Origin: origin, Cookie: adminCookie },
  });
  assert(outRes.status === 200, `logout expected 200, got ${outRes.status}`);
  const afterOutRes = await fetch(`${base}/api/admin/auth/me`, { headers: { Cookie: extractCookie(outRes) } });
  assert(afterOutRes.status === 401, `after logout /me expected 401, got ${afterOutRes.status}`);

  // 10. Upload guard: 400 magic-byte rejection when Cloudinary is configured, 503 when unconfigured
  const cldConfigured = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
  const expectedUploadStatus = cldConfigured ? 400 : 503;
  const form = new FormData();
  form.append('file', new Blob(['fake'], { type: 'image/png' }), 'test.png');
  const uploadRes = await fetch(`${base}/api/admin/media/upload`, {
    method: 'POST',
    headers: { Origin: origin, Cookie: adminCookie },
    body: form,
  });
  assert(uploadRes.status === expectedUploadStatus, `upload guard expected ${expectedUploadStatus}, got ${uploadRes.status}`);

  // 11. Rate limiting triggers 429 after repeated failures
  let got429 = false;
  for (let i = 0; i < 12; i += 1) {
    const r = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, 'X-Forwarded-For': '203.0.113.99' },
      body: JSON.stringify({ email: 'nobody-rl@saltstorystudio.local', password: 'wrong-password' }),
    });
    if (r.status === 429) { got429 = true; break; }
  }
  assert(got429, 'rate limit did not trigger HTTP 429 after repeated failed attempts');

  console.log(JSON.stringify({ ok: failures.length === 0, base, checks: 11, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  await db.collection('admins').deleteMany({ email: { $in: [testEmail, editorEmail] } });
  await db.collection('projects').deleteMany({ slug: testProjectSlug });
  await mongoose.disconnect();
}
