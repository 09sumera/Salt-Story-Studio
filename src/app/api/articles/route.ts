import { listPublishedArticles } from '@/lib/repositories/articles';
import { handleApiError, jsonOk } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const articles = await listPublishedArticles();
    return jsonOk({ ok: true, data: articles, meta: { count: articles.length } });
  } catch (error) {
    return handleApiError(error, 'articles');
  }
}
