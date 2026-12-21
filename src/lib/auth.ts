import 'server-only';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { AdminModel, type AdminRole } from '@/models/admin';

const scrypt = promisify(scryptCallback);

export const SESSION_COOKIE_NAME = 'sss_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 8;
const RATE_LIMIT_IP_MAX_ATTEMPTS = 20;
const MAX_RATE_LIMIT_KEYS = 2000;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function isPublicDemoReadOnly(): boolean {
  return process.env.PUBLIC_DEMO_READONLY === 'true';
}

export function hasAdminRole(session: AdminSession, allowed: readonly AdminRole[]): boolean {
  return allowed.includes(session.role);
}

export interface AdminSession {
  adminId: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export function isAuthConfigured(): boolean {
  const secret = process.env.AUTH_SECRET;
  return Boolean(secret && secret.length >= 32);
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET (minimum 32 characters) must be configured for admin authentication.');
  }
  return secret;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const derived = (await scrypt(password, salt, expected.length)) as Buffer;
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function signSessionToken(payload: Omit<AdminSession, 'exp'>): string {
  const secret = getAuthSecret();
  const full: AdminSession = { ...payload, exp: Date.now() + SESSION_TTL_MS };
  const body = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token || !isAuthConfigured()) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  try {
    const expectedSig = createHmac('sha256', getAuthSecret()).update(body).digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<AdminSession>;
    if (
      typeof parsed.adminId !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      (parsed.role !== 'super_admin' && parsed.role !== 'admin' && parsed.role !== 'editor') ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return parsed as AdminSession;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isAuthConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  try {
    await connectToDatabase();
    const admin = await AdminModel.findById(verified.adminId).select('isActive role email name').lean().exec();
    if (!admin || !admin.isActive) return null;
    return { ...verified, role: admin.role, email: admin.email, name: admin.name };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<
  { ok: true; session: AdminSession } | { ok: false; response: NextResponse }
> {
  if (isPublicDemoReadOnly()) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'Admin routes are disabled in read-only public demo mode.' },
        { status: 403, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
      ),
    };
  }
  if (!isAuthConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'Admin authentication is not configured (AUTH_SECRET missing).' },
        { status: 503, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
      ),
    };
  }
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'Authentication required.' },
        { status: 401, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
      ),
    };
  }
  return { ok: true, session };
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && (process.env.AUTH_URL ?? '').startsWith('https://'),
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && (process.env.AUTH_URL ?? '').startsWith('https://'),
    path: '/',
    maxAge: 0,
  });
}

/** Strict Origin/Host + Sec-Fetch-Site CSRF protection for state-changing admin routes. */
export function verifySameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false;
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

function consumeRateBucket(key: string, maxAttempts: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (loginAttempts.size > MAX_RATE_LIMIT_KEYS) {
    for (const [k, v] of loginAttempts) {
      if (v.resetAt <= now) loginAttempts.delete(k);
    }
  }
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= maxAttempts) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function checkLoginRateLimit(ip: string, email: string): { allowed: boolean; retryAfterSec: number } {
  const ipBucket = consumeRateBucket(`ip:${ip}`, RATE_LIMIT_IP_MAX_ATTEMPTS);
  if (!ipBucket.allowed) return ipBucket;
  return consumeRateBucket(`acct:${ip}:${email}`, RATE_LIMIT_MAX_ATTEMPTS);
}

export function clearLoginRateLimit(ip: string, email: string): void {
  loginAttempts.delete(`acct:${ip}:${email}`);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}
