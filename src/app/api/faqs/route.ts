import { listPublishedFaqs } from '@/lib/repositories/faqs';
import { handleApiError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const faqs = await listPublishedFaqs();
    return jsonOk({ ok: true, data: faqs, meta: { count: faqs.length } });
  } catch (error) {
    return handleApiError(error, 'faqs');
  }
}
