import { getProjectCategoryCounts, listPublishedProjects } from '@/lib/repositories/projects';
import { handleApiError, isValidPortfolioCategory, jsonError, jsonOk } from '@/lib/api';
import { ALL_PROJECTS_FILTER } from '@/lib/projects';
import type { PortfolioCategory } from '@/types/projects';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const categoryParam = url.searchParams.get('category');
    const featuredParam = url.searchParams.get('featured');

    let category: PortfolioCategory | undefined;
    if (categoryParam && categoryParam !== ALL_PROJECTS_FILTER) {
      if (!isValidPortfolioCategory(categoryParam)) {
        return jsonError('Invalid portfolio category.', 400);
      }
      category = categoryParam;
    }

    let featured: boolean | undefined;
    if (featuredParam !== null) {
      if (featuredParam === 'true') featured = true;
      else if (featuredParam === 'false') featured = false;
      else return jsonError('Invalid featured parameter.', 400);
    }

    const [projects, counts] = await Promise.all([
      listPublishedProjects({ category, featured }),
      getProjectCategoryCounts(),
    ]);

    return jsonOk({
      ok: true,
      data: projects,
      meta: { count: projects.length, totalPublished: counts[ALL_PROJECTS_FILTER], counts },
    });
  } catch (error) {
    return handleApiError(error, 'projects');
  }
}
