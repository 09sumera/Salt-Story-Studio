import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  return NextResponse.json(
    { ok: true, admin: { email: auth.session.email, name: auth.session.name, role: auth.session.role } },
    { status: 200, headers: { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' } },
  );
}
