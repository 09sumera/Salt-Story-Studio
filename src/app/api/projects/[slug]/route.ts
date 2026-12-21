import { getPublishedProjectBySlug } from '@/lib/repositories/projects';
import { handleApiError, isValidSlug, jsonError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    if (!isValidSlug(slug)) {
      return jsonError('Invalid project slug.', 400);
    }
    const project = await getPublishedProjectBySlug(slug);
    if (!project) {
      return jsonError('Project not found.', 404);
    }
    return jsonOk({ ok: true, data: project });
  } catch (error) {
    return handleApiError(error, 'projects:detail');
  }
}
