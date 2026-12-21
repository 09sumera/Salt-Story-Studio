import mongoose from 'mongoose';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'salt_story_studio';
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = (process.env.ADMIN_NAME || 'Studio Admin').trim();
const role = process.env.ADMIN_ROLE === 'super_admin' || process.env.ADMIN_ROLE === 'admin' || process.env.ADMIN_ROLE === 'editor'
  ? process.env.ADMIN_ROLE
  : 'super_admin';

if (!uri || !email || !password) {
  console.error('Usage: set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD (min 12 chars) in environment before running npm run admin:provision.');
  process.exit(1);
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('ADMIN_EMAIL must be a valid email address.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters.');
  process.exit(1);
}

const salt = randomBytes(16).toString('hex');
const derived = await scrypt(password, salt, 64);
const passwordHash = `scrypt:${salt}:${derived.toString('hex')}`;

await mongoose.connect(uri, { dbName, bufferCommands: false, serverSelectionTimeoutMS: 12000 });
try {
  const now = new Date();
  const res = await mongoose.connection.db.collection('admins').updateOne(
    { email },
    {
      $set: { email, name, passwordHash, role, isActive: true, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  console.log(JSON.stringify({ ok: true, email, role, upserted: Boolean(res.upsertedCount), database: dbName }, null, 2));
} finally {
  await mongoose.disconnect();
}
