import { listPublishedServices } from '@/lib/repositories/services';
import { handleApiError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const services = await listPublishedServices();
    const deliverableTotal = services.reduce((sum, service) => sum + service.deliverables.length, 0);
    return jsonOk({
      ok: true,
      data: services,
      meta: { count: services.length, deliverableTotal },
    });
  } catch (error) {
    return handleApiError(error, 'services');
  }
}
