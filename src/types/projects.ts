import type { ServiceSlug } from '@/types/content';

export const PORTFOLIO_CATEGORIES = [
  'Branding',
  'Graphic Design',
  'Social Media',
  'Photography',
  'Videography',
  'Packaging',
  'UI/UX',
  'Websites',
  'Advertising Campaigns',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];
export type ProjectType = 'concept' | 'personal' | 'commercial';
export type ProjectTone = 'buttermilk' | 'blue' | 'burgundy';
export type ProjectArtworkVariant = 'weave' | 'type' | 'orbit' | 'campaign' | 'packaging' | 'frame';
export type ProjectFrameSize = 'wide' | 'tall' | 'standard';

export interface ProjectMediaItem {
  id: string;
  kind: 'artwork' | 'image' | 'video';
  alt: string;
  caption: string;
  aspect: 'wide' | 'tall' | 'square' | 'portrait';
  tone: ProjectTone;
  artworkVariant?: ProjectArtworkVariant;
  artworkLabel?: string;
  src?: string;
  poster?: string;
  cloudinaryPublicId?: string;
}

export interface ProjectVerifiedResult {
  label: string;
  value: string;
  note?: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  fullOverview: string;
  projectType: ProjectType;
  typeLabel: string;
  clientName?: string;
  industryId: string;
  categories: readonly PortfolioCategory[];
  relatedServiceIds: readonly ServiceSlug[];
  challenge: string;
  strategy: string;
  designDirection: string;
  deliverables: readonly string[];
  coverArtwork: {
    variant: ProjectArtworkVariant;
    tone: ProjectTone;
    size: ProjectFrameSize;
    alt: string;
    caption: string;
    label?: string;
  };
  gallery: readonly ProjectMediaItem[];
  verifiedResults?: readonly ProjectVerifiedResult[];
  featured: boolean;
  publicationStatus: 'draft' | 'published';
  displayOrder: number;
  seo: {
    title: string;
    description: string;
  };
}
