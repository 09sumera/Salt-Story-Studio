import { getSiteSettings } from '@/lib/repositories/site-settings';
import { handleApiError, jsonError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getSiteSettings();
    if (!settings) {
      return jsonError('Site settings not found.', 404);
    }
    return jsonOk({ ok: true, data: settings });
  } catch (error) {
    return handleApiError(error, 'site-settings');
  }
}
