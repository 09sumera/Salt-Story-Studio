import mongoose from 'mongoose';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dbName = process.env.MONGODB_DB || 'salt_story_studio';
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MONGODB_URI is required. Run via: npm run db:seed');
  process.exit(1);
}

const seedPath = fileURLToPath(new URL('./seed-payload.json', import.meta.url));
const payload = JSON.parse(readFileSync(seedPath, 'utf8'));

const PLANNED_COLLECTIONS = [
  'admins',
  'services',
  'projects',
  'articles',
  'team_members',
  'industries',
  'site_settings',
  'faqs',
  'media',
];

async function upsertMany(db, collectionName, keyField, records) {
  const col = db.collection(collectionName);
  const now = new Date();
  let upserted = 0;
  let modified = 0;
  for (const record of records) {
    const res = await col.updateOne(
      { [keyField]: record[keyField] },
      { $set: { ...record, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
    if (res.upsertedCount) upserted += 1;
    else if (res.modifiedCount) modified += 1;
  }
  return { total: records.length, upserted, modified };
}

async function main() {
  await mongoose.connect(uri, { dbName, bufferCommands: false, serverSelectionTimeoutMS: 12000 });
  const db = mongoose.connection.db;

  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));
  for (const name of PLANNED_COLLECTIONS) {
    if (!existing.has(name)) {
      await db.createCollection(name);
    }
  }

  await Promise.all([
    db.collection('admins').createIndex({ email: 1 }, { unique: true }),
    db.collection('services').createIndex({ serviceId: 1 }, { unique: true }),
    db.collection('services').createIndex({ slug: 1 }, { unique: true }),
    db.collection('projects').createIndex({ projectId: 1 }, { unique: true }),
    db.collection('projects').createIndex({ slug: 1 }, { unique: true }),
    db.collection('articles').createIndex({ articleId: 1 }, { unique: true }),
    db.collection('articles').createIndex({ slug: 1 }, { unique: true }),
    db.collection('team_members').createIndex({ memberId: 1 }, { unique: true }),
    db.collection('industries').createIndex({ industryId: 1 }, { unique: true }),
    db.collection('site_settings').createIndex({ key: 1 }, { unique: true }),
    db.collection('faqs').createIndex({ faqId: 1 }, { unique: true }),
    db.collection('media').createIndex({ mediaId: 1 }, { unique: true }),
  ]);

  const results = {
    industries: await upsertMany(db, 'industries', 'industryId', payload.industries),
    services: await upsertMany(db, 'services', 'serviceId', payload.services),
    projects: await upsertMany(db, 'projects', 'projectId', payload.projects),
    site_settings: await upsertMany(db, 'site_settings', 'key', [payload.siteSettings]),
    media: await upsertMany(db, 'media', 'mediaId', payload.media),
  };

  const deliverablesSeeded = payload.services.reduce((sum, s) => sum + s.deliverables.length, 0);
  if (deliverablesSeeded !== 76) {
    throw new Error(`Expected 76 deliverables in seed payload, found ${deliverablesSeeded}`);
  }

  const counts = {};
  for (const name of PLANNED_COLLECTIONS) {
    counts[name] = await db.collection(name).countDocuments();
  }

  console.log(JSON.stringify({ ok: true, database: db.databaseName, deliverablesSeeded, results, counts }, null, 2));
}

main()
  .catch((error) => {
    console.error('Seed failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
