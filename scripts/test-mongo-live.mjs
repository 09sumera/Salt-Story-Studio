import mongoose from 'mongoose';

const base = process.env.TEST_BASE_URL || 'http://localhost:3105';
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'salt_story_studio';

if (!uri) {
  console.error('MONGODB_URI missing');
  process.exit(1);
}

const failures = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };

async function checkJson(path, expectedStatus, validator) {
  const res = await fetch(`${base}${path}`);
  const text = await res.text();
  assert(res.status === expectedStatus, `${path}: expected ${expectedStatus}, got ${res.status}`);
  assert(res.headers.get('x-content-type-options') === 'nosniff', `${path}: missing X-Content-Type-Options: nosniff`);
  assert(!text.includes('mongodb+srv://') && !text.includes('passwordHash'), `${path}: potential secret leaked in body`);
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-JSON */ }
  if (validator) validator(body, res);
  return body;
}

async function main() {
  // 1. Direct MongoDB Atlas verification
  await mongoose.connect(uri, { dbName, bufferCommands: false, serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  const cols = new Set((await db.listCollections().toArray()).map((c) => c.name));
  const planned = ['admins', 'services', 'projects', 'articles', 'team_members', 'industries', 'site_settings', 'faqs', 'media'];
  for (const name of planned) assert(cols.has(name), `missing collection in Atlas: ${name}`);

  const services = await db.collection('services').find({}).toArray();
  const deliverableTotal = services.reduce((sum, s) => sum + (s.deliverables?.length || 0), 0);
  assert(services.length === 6, `Atlas services expected 6, got ${services.length}`);
  assert(deliverableTotal === 76, `Atlas deliverables expected 76, got ${deliverableTotal}`);
  assert((await db.collection('projects').countDocuments()) === 6, 'Atlas projects expected 6 (5 published + 1 draft)');
  assert((await db.collection('projects').countDocuments({ publicationStatus: 'published' })) === 5, 'Atlas published projects expected 5');
  assert((await db.collection('projects').countDocuments({ publicationStatus: 'draft' })) === 1, 'Atlas draft projects expected 1');
  assert((await db.collection('industries').countDocuments()) === 7, 'Atlas industries expected 7');
  assert((await db.collection('site_settings').countDocuments()) === 1, 'Atlas site_settings expected 1');
  assert((await db.collection('admins').countDocuments()) === 0, 'Atlas admins should stay 0 until Phase K2');

  // Verify unique indexes exist
  const projectIndexes = await db.collection('projects').indexes();
  assert(projectIndexes.some((idx) => idx.key?.slug === 1 && idx.unique), 'projects.slug missing unique index');
  const serviceIndexes = await db.collection('services').indexes();
  assert(serviceIndexes.some((idx) => idx.key?.slug === 1 && idx.unique), 'services.slug missing unique index');
  await mongoose.disconnect();

  // 2. Live API Route Handler tests
  await checkJson('/api/health', 200, (b) => {
    assert(b?.ok === true && b?.status === 'connected' && b?.database === dbName, `/api/health unexpected payload: ${JSON.stringify(b)}`);
  });
  await checkJson('/api/services', 200, (b) => {
    assert(b?.data?.length === 6 && b?.meta?.deliverableTotal === 76, '/api/services count mismatch');
  });
  await checkJson('/api/services/branding-strategy', 200, (b) => {
    assert(b?.data?.deliverables?.length === 12, '/api/services/branding-strategy expected 12 deliverables');
  });
  await checkJson('/api/services/not-a-service', 404);
  await checkJson('/api/services/INVALID_SLUG!', 400);

  await checkJson('/api/projects', 200, (b) => {
    assert(b?.data?.length === 5, '/api/projects expected 5 published projects');
    assert(b?.meta?.counts?.Videography === 0, '/api/projects Videography count expected 0');
    assert(!b.data.some((p) => p.slug === 'quiet-signal-draft'), '/api/projects leaked draft project');
  });
  await checkJson('/api/projects?featured=true', 200, (b) => {
    assert(b?.data?.length === 3 && b.data.every((p) => p.featured), '/api/projects?featured=true expected 3 featured');
  });
  await checkJson('/api/projects?category=Branding', 200, (b) => {
    assert(b?.data?.length === 3, '/api/projects?category=Branding expected 3');
  });
  await checkJson('/api/projects?category=Videography', 200, (b) => {
    assert(b?.data?.length === 0, '/api/projects?category=Videography expected 0');
  });
  await checkJson('/api/projects?category=NonExistent', 400);
  await checkJson('/api/projects?featured=maybe', 400);
  await checkJson('/api/projects/a-softer-kind-of-structure', 200, (b) => {
    assert(b?.data?.slug === 'a-softer-kind-of-structure', '/api/projects detail mismatch');
  });
  await checkJson('/api/projects/quiet-signal-draft', 404);
  await checkJson('/api/projects/not-a-project', 404);
  await checkJson('/api/projects/BAD$SLUG', 400);

  await checkJson('/api/industries', 200, (b) => assert(b?.data?.length === 7, '/api/industries expected 7'));
  await checkJson('/api/site-settings', 200, (b) => {
    assert(b?.data?.about?.missionVision?.mission?.includes('discover their unique identity'), '/api/site-settings missing mission');
    assert(b?.data?.processStages?.length === 6, '/api/site-settings expected 6 process stages');
  });
  await checkJson('/api/articles', 200, (b) => assert(Array.isArray(b?.data) && b.data.length === 0, '/api/articles expected []'));
  await checkJson('/api/team-members', 200, (b) => assert(Array.isArray(b?.data) && b.data.length === 0, '/api/team-members expected []'));
  await checkJson('/api/faqs', 200, (b) => assert(Array.isArray(b?.data) && b.data.length === 0, '/api/faqs expected []'));

  // Disallowed write method and non-existent admins endpoint
  const postRes = await fetch(`${base}/api/services`, { method: 'POST', body: '{}' });
  assert(postRes.status === 405, `POST /api/services expected 405, got ${postRes.status}`);
  const adminsRes = await fetch(`${base}/api/admins`);
  assert(adminsRes.status === 404, `GET /api/admins expected 404, got ${adminsRes.status}`);

  // 3. Live SSR pages against MongoDB
  const ssrChecks = [
    ['/', 200, 'A softer kind of structure'],
    ['/work', 200, 'Objects worth keeping'],
    ['/work/a-softer-kind-of-structure', 200, 'Identity direction study'],
    ['/work/quiet-signal-draft', 404, null],
    ['/work/not-a-project', 404, null],
    ['/services', 200, '15 deliverables'],
    ['/services/content-creation', 200, 'Post-production'],
    ['/services/not-a-service', 404, null],
    ['/about', 200, 'Likhith P Arya'],
    ['/process', 200, 'Strategise'],
    ['/industries', 200, 'FMCG'],
  ];
  for (const [route, status, needle] of ssrChecks) {
    const res = await fetch(`${base}${route}`);
    const html = await res.text();
    const normalizedHtml = html.replace(/<!--[\s\S]*?-->/g, '');
    assert(res.status === status, `SSR ${route}: expected ${status}, got ${res.status}`);
    if (needle) assert(normalizedHtml.includes(needle), `SSR ${route}: missing expected content "${needle}"`);
    assert(!html.includes('mongodb+srv://'), `SSR ${route}: potential URI leak`);
  }

  console.log(JSON.stringify({ ok: failures.length === 0, base, database: dbName, deliverableTotal, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error('Integration test crashed:', error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
});
