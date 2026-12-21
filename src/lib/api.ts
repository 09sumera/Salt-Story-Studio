import { NextResponse } from 'next/server';
import { PORTFOLIO_CATEGORIES, type PortfolioCategory } from '@/types/projects';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_CATEGORIES = new Set<string>(PORTFOLIO_CATEGORIES);

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
};

export function isValidSlug(value: string): boolean {
  return value.length > 0 && value.length <= 120 && SLUG_PATTERN.test(value);
}

export function isValidPortfolioCategory(value: string): value is PortfolioCategory {
  return VALID_CATEGORIES.has(value);
}

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: BASE_HEADERS });
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json(
    { ok: false, error: message },
    {
      status,
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    },
  );
}

export function handleApiError(error: unknown, context: string): NextResponse {
  const errName = error instanceof Error ? error.name : 'UnknownError';
  console.error(`[api:${context}] ${errName}`);
  return jsonError('Service temporarily unavailable.', 503);
}
