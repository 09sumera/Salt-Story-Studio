import 'server-only';
import { aboutPageContent, coreValues, teamDepartments } from '@/data/about';
import { industries as fallbackIndustries } from '@/data/industries';
import { serviceRegistry as fallbackServices, type KitchenService } from '@/data/kitchen-services';
import { processStages as fallbackProcessStages } from '@/data/process';
import { siteConfig } from '@/config/site';
import { getFeaturedProjects as getLocalFeaturedProjects, getProjectBySlug as getLocalProjectBySlug, getPublishedProjects as getLocalPublishedProjects } from '@/lib/projects';
import { getPublishedArticleBySlug, listPublishedArticles, type ArticleDTO } from '@/lib/repositories/articles';
import { listPublishedFaqs, type FaqDTO } from '@/lib/repositories/faqs';
import { listPublishedIndustries } from '@/lib/repositories/industries';
import { getPublishedProjectBySlug, listPublishedProjects } from '@/lib/repositories/projects';
import { getPublishedServiceBySlug, listPublishedServices } from '@/lib/repositories/services';
import { getSiteSettings, type SiteSettingsDTO } from '@/lib/repositories/site-settings';
import type { IndustryRecord } from '@/types/pages';
import type { ProjectRecord } from '@/types/projects';

function hasMongoConfig(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

function shouldAllowFallback(): boolean {
  if (process.env.ALLOW_LOCAL_FALLBACK === 'true') return true;
  return process.env.NODE_ENV !== 'production';
}

function handleDbReadError(scope: string, error: unknown): void {
  const errName = error instanceof Error ? error.name : 'UnknownError';
  if (!shouldAllowFallback()) {
    console.error(`[content:${scope}] Production database read failed (${errName}); refusing stale fallback.`);
    throw error;
  }
  console.warn(`[content:${scope}] Falling back to local typed registry (${errName}).`);
}

function buildFallbackSiteSettings(): SiteSettingsDTO {
  return {
    name: siteConfig.name,
    tagline: siteConfig.tagline,
    descriptor: siteConfig.descriptor,
    location: 'Bengaluru, India',
    navigation: siteConfig.navigation.map((item) => ({ label: item.label, href: item.href })),
    footerNavigation: siteConfig.footerNavigation.map((item) => ({ label: item.label, href: item.href })),
    socials: siteConfig.socials.map((item) => ({ label: item.label, href: item.href })),
    about: {
      hero: { title: aboutPageContent.hero.title, introduction: aboutPageContent.hero.introduction },
      story: { thesis: aboutPageContent.story.thesis, paragraphs: [...aboutPageContent.story.paragraphs] },
      whySalt: { title: aboutPageContent.whySalt.title, body: aboutPageContent.whySalt.body },
      missionVision: {
        approvalStatus: aboutPageContent.missionVision.approvalStatus,
        mission: aboutPageContent.missionVision.mission,
        vision: aboutPageContent.missionVision.vision,
      },
      philosophy: { title: aboutPageContent.philosophy.title, body: aboutPageContent.philosophy.body },
      founder: {
        name: aboutPageContent.founder.name,
        role: aboutPageContent.founder.role,
        note: [...aboutPageContent.founder.note],
        portraitStatus: aboutPageContent.founder.portraitStatus,
      },
    },
    coreValues: coreValues.map((item) => ({ ...item })),
    teamDepartments: teamDepartments.map((item) => ({ ...item })),
    processStages: fallbackProcessStages.map((item) => ({ ...item })),
    seoDefaults: {
      title: 'Salt Story Studio — A little salt. A better story.',
      description: 'We blend strategy, creativity, design and storytelling to build brands worth remembering.',
    },
  };
}

export async function loadPublishedServices(): Promise<KitchenService[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return [...fallbackServices];
  }
  try {
    const services = await listPublishedServices();
    if (services.length === 0 && !shouldAllowFallback()) return services;
    return services.length ? services : [...fallbackServices];
  } catch (error) {
    handleDbReadError('services', error);
    return [...fallbackServices];
  }
}

export async function loadServiceBySlug(slug: string): Promise<KitchenService | null> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return fallbackServices.find((service) => service.slug === slug && service.publicationStatus === 'published') ?? null;
  }
  try {
    // Do NOT fall back to local data on a null DB result — missing/draft slugs must 404.
    return await getPublishedServiceBySlug(slug);
  } catch (error) {
    handleDbReadError('service:detail', error);
    return fallbackServices.find((service) => service.slug === slug && service.publicationStatus === 'published') ?? null;
  }
}

export async function loadPublishedProjects(): Promise<ProjectRecord[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return getLocalPublishedProjects();
  }
  try {
    return await listPublishedProjects();
  } catch (error) {
    handleDbReadError('projects', error);
    return getLocalPublishedProjects();
  }
}

export async function loadFeaturedProjects(): Promise<ProjectRecord[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return getLocalFeaturedProjects();
  }
  try {
    return await listPublishedProjects({ featured: true });
  } catch (error) {
    handleDbReadError('projects:featured', error);
    return getLocalFeaturedProjects();
  }
}

export async function loadProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return getLocalProjectBySlug(slug) ?? null;
  }
  try {
    // Do NOT fall back to local data on a null DB result — missing/draft slugs must 404.
    return await getPublishedProjectBySlug(slug);
  } catch (error) {
    handleDbReadError('project:detail', error);
    return getLocalProjectBySlug(slug) ?? null;
  }
}

export async function loadPublishedIndustries(): Promise<IndustryRecord[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return [...fallbackIndustries];
  }
  try {
    const items = await listPublishedIndustries();
    if (items.length === 0 && !shouldAllowFallback()) return items;
    return items.length ? items : [...fallbackIndustries];
  } catch (error) {
    handleDbReadError('industries', error);
    return [...fallbackIndustries];
  }
}

export async function loadSiteSettings(): Promise<SiteSettingsDTO> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return buildFallbackSiteSettings();
  }
  try {
    const settings = await getSiteSettings();
    if (!settings && !shouldAllowFallback()) throw new Error('Primary site_settings document missing in MongoDB.');
    return settings ?? buildFallbackSiteSettings();
  } catch (error) {
    handleDbReadError('site-settings', error);
    return buildFallbackSiteSettings();
  }
}

export async function loadPublishedArticles(): Promise<ArticleDTO[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return [];
  }
  try {
    return await listPublishedArticles();
  } catch (error) {
    handleDbReadError('articles', error);
    return [];
  }
}

export async function loadArticleBySlug(slug: string): Promise<ArticleDTO | null> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return null;
  }
  try {
    return await getPublishedArticleBySlug(slug);
  } catch (error) {
    handleDbReadError('article:detail', error);
    return null;
  }
}

export async function loadPublishedFaqs(): Promise<FaqDTO[]> {
  if (!hasMongoConfig()) {
    if (!shouldAllowFallback()) throw new Error('MONGODB_URI is required in production.');
    return [];
  }
  try {
    return await listPublishedFaqs();
  } catch (error) {
    handleDbReadError('faqs', error);
    return [];
  }
}
