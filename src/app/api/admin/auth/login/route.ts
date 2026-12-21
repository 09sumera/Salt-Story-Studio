import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { AdminModel } from '@/models/admin';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  isAuthConfigured,
  isPublicDemoReadOnly,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySameOrigin,
} from '@/lib/auth';
import { isPlainObject } from '@/lib/admin-validation';

const DUMMY_SCRYPT_HASH = `scrypt:${'0'.repeat(32)}:${'0'.repeat(128)}`;

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (isPublicDemoReadOnly()) {
    return NextResponse.json(
      { ok: false, error: 'Admin login is disabled in read-only public demo mode.' },
      { status: 403, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
    );
  }
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Admin authentication is not configured (AUTH_SECRET missing).' },
      { status: 503, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
    );
  }
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid request origin.' },
      { status: 403, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 });
  }
  if (!isPlainObject(body)) {
    return NextResponse.json({ ok: false, error: 'Invalid credentials payload.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password || email.length > 200 || password.length > 200) {
    return NextResponse.json({ ok: false, error: 'Email and password are required.' }, { status: 400 });
  }

  const ip = getClientIp(request);
  const rate = checkLoginRateLimit(ip, email);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many login attempts. Try again in ${rate.retryAfterSec}s.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec), 'Cache-Control': 'no-store' } },
    );
  }

  try {
    await connectToDatabase();
    const admin = await AdminModel.findOne({ email }).select('+passwordHash email name role isActive').exec();
    if (!admin || !admin.isActive) {
      await verifyPassword(password, DUMMY_SCRYPT_HASH);
      return NextResponse.json({ ok: false, error: 'Invalid email or password.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }
    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ ok: false, error: 'Invalid email or password.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }

    clearLoginRateLimit(ip, email);
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signSessionToken({
      adminId: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
    const response = NextResponse.json(
      { ok: true, admin: { email: admin.email, name: admin.name, role: admin.role } },
      { status: 200, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
    );
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error('[admin:login]', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ ok: false, error: 'Login temporarily unavailable.' }, { status: 503 });
  }
}
