import { connectToDatabase } from '@/lib/db';
import { handleApiError, jsonError } from '@/lib/api';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const start = Date.now();
  try {
    const conn = await connectToDatabase();
    if (conn.connection.readyState !== 1 || !conn.connection.db) {
      return jsonError('Database not connected.', 503);
    }
    await conn.connection.db.admin().ping();
    return NextResponse.json(
      {
        ok: true,
        status: 'connected',
        database: conn.connection.name,
        latencyMs: Date.now() - start,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    return handleApiError(error, 'health');
  }
}
