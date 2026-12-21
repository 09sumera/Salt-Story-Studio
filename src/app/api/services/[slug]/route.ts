import { getPublishedServiceBySlug } from '@/lib/repositories/services';
import { handleApiError, isValidSlug, jsonError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    if (!isValidSlug(slug)) {
      return jsonError('Invalid service slug.', 400);
    }
    const service = await getPublishedServiceBySlug(slug);
    if (!service) {
      return jsonError('Service not found.', 404);
    }
    return jsonOk({ ok: true, data: service });
  } catch (error) {
    return handleApiError(error, 'services:detail');
  }
}
