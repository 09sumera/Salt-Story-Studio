import { projectRegistry } from '@/data/projects';
import { PORTFOLIO_CATEGORIES, type PortfolioCategory, type ProjectRecord } from '@/types/projects';

export const ALL_PROJECTS_FILTER = 'All Projects' as const;
export type PortfolioFilter = typeof ALL_PROJECTS_FILTER | PortfolioCategory;

export const PORTFOLIO_FILTERS: readonly PortfolioFilter[] = [ALL_PROJECTS_FILTER, ...PORTFOLIO_CATEGORIES];

export function getPublishedProjects(projects: readonly ProjectRecord[] = projectRegistry): ProjectRecord[] {
  return [...projects]
    .filter((project) => project.publicationStatus === 'published')
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getFeaturedProjects(projects: readonly ProjectRecord[] = projectRegistry): ProjectRecord[] {
  return getPublishedProjects(projects).filter((project) => project.featured);
}

export function getProjectBySlug(slug: string, projects: readonly ProjectRecord[] = projectRegistry): ProjectRecord | undefined {
  return getPublishedProjects(projects).find((project) => project.slug === slug);
}

export function filterProjectsByCategory(
  projects: readonly ProjectRecord[],
  filter: PortfolioFilter,
): ProjectRecord[] {
  const published = getPublishedProjects(projects);
  const matching = filter === ALL_PROJECTS_FILTER
    ? published
    : published.filter((project) => project.categories.includes(filter));

  const seen = new Set<string>();
  return matching.filter((project) => {
    if (seen.has(project.id)) return false;
    seen.add(project.id);
    return true;
  });
}

export function getCategoryCounts(projects: readonly ProjectRecord[] = projectRegistry): Record<PortfolioFilter, number> {
  const published = getPublishedProjects(projects);
  const counts = { [ALL_PROJECTS_FILTER]: published.length } as Record<PortfolioFilter, number>;
  for (const category of PORTFOLIO_CATEGORIES) {
    counts[category] = published.filter((project) => project.categories.includes(category)).length;
  }
  return counts;
}

export function getNextProject(currentSlug: string, projects: readonly ProjectRecord[] = projectRegistry): ProjectRecord | undefined {
  const published = getPublishedProjects(projects);
  if (published.length < 2) return undefined;
  const index = published.findIndex((project) => project.slug === currentSlug);
  if (index === -1) return undefined;
  return published[(index + 1) % published.length];
}
