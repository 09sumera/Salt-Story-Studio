import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { ProjectModel, type IProject } from '@/models/project';
import { PORTFOLIO_CATEGORIES, type PortfolioCategory, type ProjectRecord } from '@/types/projects';
import { ALL_PROJECTS_FILTER, type PortfolioFilter } from '@/lib/projects';

function mapProject(doc: IProject): ProjectRecord {
  return {
    id: doc.projectId,
    slug: doc.slug,
    number: doc.number,
    title: doc.title,
    shortDescription: doc.shortDescription,
    fullOverview: doc.fullOverview,
    projectType: doc.projectType,
    typeLabel: doc.typeLabel,
    ...(doc.clientName ? { clientName: doc.clientName } : {}),
    industryId: doc.industryId,
    categories: [...doc.categories],
    relatedServiceIds: [...doc.relatedServiceIds],
    challenge: doc.challenge,
    strategy: doc.strategy,
    designDirection: doc.designDirection,
    deliverables: [...doc.deliverables],
    coverArtwork: {
      variant: doc.coverArtwork.variant,
      tone: doc.coverArtwork.tone,
      size: doc.coverArtwork.size,
      alt: doc.coverArtwork.alt,
      caption: doc.coverArtwork.caption,
      ...(doc.coverArtwork.label ? { label: doc.coverArtwork.label } : {}),
    },
    gallery: doc.gallery.map((item) => ({
      id: item.id,
      kind: item.kind,
      alt: item.alt,
      caption: item.caption,
      aspect: item.aspect,
      tone: item.tone,
      ...(item.artworkVariant ? { artworkVariant: item.artworkVariant } : {}),
      ...(item.artworkLabel ? { artworkLabel: item.artworkLabel } : {}),
      ...(item.src ? { src: item.src } : {}),
      ...(item.poster ? { poster: item.poster } : {}),
      ...(item.cloudinaryPublicId ? { cloudinaryPublicId: item.cloudinaryPublicId } : {}),
    })),
    ...(doc.verifiedResults && doc.verifiedResults.length
      ? {
          verifiedResults: doc.verifiedResults.map((result) => ({
            label: result.label,
            value: result.value,
            ...(result.note ? { note: result.note } : {}),
          })),
        }
      : {}),
    featured: doc.featured,
    publicationStatus: doc.publicationStatus,
    displayOrder: doc.displayOrder,
    seo: { title: doc.seo.title, description: doc.seo.description },
  };
}

export async function listPublishedProjects(options?: {
  category?: PortfolioCategory;
  featured?: boolean;
}): Promise<ProjectRecord[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = { publicationStatus: 'published' };
  if (options?.category) filter.categories = options.category;
  if (typeof options?.featured === 'boolean') filter.featured = options.featured;

  const docs = await ProjectModel.find(filter)
    .sort({ displayOrder: 1 })
    .lean<IProject[]>()
    .exec();
  return docs.map(mapProject);
}

export async function getPublishedProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  await connectToDatabase();
  const doc = await ProjectModel.findOne({ slug, publicationStatus: 'published' })
    .lean<IProject | null>()
    .exec();
  return doc ? mapProject(doc) : null;
}

export async function getProjectCategoryCounts(): Promise<Record<PortfolioFilter, number>> {
  const published = await listPublishedProjects();
  const counts = { [ALL_PROJECTS_FILTER]: published.length } as Record<PortfolioFilter, number>;
  for (const category of PORTFOLIO_CATEGORIES) {
    counts[category] = published.filter((project) => project.categories.includes(category)).length;
  }
  return counts;
}
