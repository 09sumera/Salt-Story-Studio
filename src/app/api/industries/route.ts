import { listPublishedIndustries } from '@/lib/repositories/industries';
import { handleApiError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const industries = await listPublishedIndustries();
    return jsonOk({ ok: true, data: industries, meta: { count: industries.length } });
  } catch (error) {
    return handleApiError(error, 'industries');
  }
}
