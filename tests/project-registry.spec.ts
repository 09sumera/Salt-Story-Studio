import { expect, test } from '@playwright/test';
import { serviceRegistry } from '../src/data/kitchen-services';
import { projectRegistry } from '../src/data/projects';
import {
  ALL_PROJECTS_FILTER,
  filterProjectsByCategory,
  getCategoryCounts,
  getFeaturedProjects,
  getNextProject,
  getProjectBySlug,
  getPublishedProjects,
} from '../src/lib/projects';
import { PORTFOLIO_CATEGORIES } from '../src/types/projects';

test('project registry keeps unique IDs, slugs and valid portfolio categories', () => {
  expect(new Set(projectRegistry.map((project) => project.id)).size).toBe(projectRegistry.length);
  expect(new Set(projectRegistry.map((project) => project.slug)).size).toBe(projectRegistry.length);
  expect(projectRegistry.every((project) => project.id === project.slug)).toBe(true);

  const validCategories = new Set<string>(PORTFOLIO_CATEGORIES);
  expect(PORTFOLIO_CATEGORIES).toHaveLength(9);
  for (const project of projectRegistry) {
    expect(project.categories.length).toBeGreaterThan(0);
    expect(project.categories.every((category) => validCategories.has(category))).toBe(true);
    expect(new Set(project.categories).size).toBe(project.categories.length);
  }
});

test('published and featured selectors exclude unpublished draft projects', () => {
  const published = getPublishedProjects();
  const drafts = projectRegistry.filter((project) => project.publicationStatus === 'draft');
  expect(drafts.length).toBeGreaterThan(0);
  expect(published.every((project) => project.publicationStatus === 'published')).toBe(true);
  for (const draft of drafts) {
    expect(getProjectBySlug(draft.slug)).toBeUndefined();
    expect(published.some((project) => project.id === draft.id)).toBe(false);
  }

  const featured = getFeaturedProjects();
  expect(featured.length).toBeGreaterThan(0);
  expect(featured.every((project) => project.featured && project.publicationStatus === 'published')).toBe(true);
});

test('multi-category filtering returns unique published entries and handles empty states', () => {
  const published = getPublishedProjects();
  expect(filterProjectsByCategory(projectRegistry, ALL_PROJECTS_FILTER)).toEqual(published);

  const branding = filterProjectsByCategory(projectRegistry, 'Branding');
  expect(branding.length).toBeGreaterThan(1);
  expect(new Set(branding.map((project) => project.id)).size).toBe(branding.length);
  expect(branding.every((project) => project.categories.includes('Branding'))).toBe(true);

  const packaging = filterProjectsByCategory(projectRegistry, 'Packaging');
  expect(packaging.length).toBeGreaterThan(1);
  expect(packaging.every((project) => project.categories.includes('Packaging'))).toBe(true);

  // Videography is intentionally reserved for future approved footage (only draft exists).
  const videography = filterProjectsByCategory(projectRegistry, 'Videography');
  expect(videography).toEqual([]);

  const counts = getCategoryCounts(projectRegistry);
  expect(counts[ALL_PROJECTS_FILTER]).toBe(published.length);
  expect(counts.Videography).toBe(0);
});

test('related service references resolve and conceptual projects are explicitly labeled', () => {
  const serviceIds = new Set(serviceRegistry.map((service) => service.id));
  for (const project of projectRegistry) {
    expect(project.relatedServiceIds.length).toBeGreaterThan(0);
    expect(project.relatedServiceIds.every((id) => serviceIds.has(id))).toBe(true);
    if (project.projectType !== 'commercial') {
      expect(project.clientName).toBeUndefined();
      expect(project.verifiedResults).toBeUndefined();
      expect(project.typeLabel.length).toBeGreaterThan(0);
    }
  }

  const published = getPublishedProjects();
  const next = getNextProject(published[published.length - 1].slug);
  expect(next?.slug).toBe(published[0].slug);
});
