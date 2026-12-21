import mongoose, { Schema, type Model } from 'mongoose';
import {
  PORTFOLIO_CATEGORIES,
  type PortfolioCategory,
  type ProjectArtworkVariant,
  type ProjectFrameSize,
  type ProjectMediaItem,
  type ProjectTone,
  type ProjectType,
  type ProjectVerifiedResult,
} from '@/types/projects';
import type { ContentStatus, ServiceSlug } from '@/types/content';

export interface IProject {
  projectId: string;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  fullOverview: string;
  projectType: ProjectType;
  typeLabel: string;
  clientName?: string;
  industryId: string;
  categories: PortfolioCategory[];
  relatedServiceIds: ServiceSlug[];
  challenge: string;
  strategy: string;
  designDirection: string;
  deliverables: string[];
  coverArtwork: {
    variant: ProjectArtworkVariant;
    tone: ProjectTone;
    size: ProjectFrameSize;
    alt: string;
    caption: string;
    label?: string;
  };
  gallery: ProjectMediaItem[];
  verifiedResults?: ProjectVerifiedResult[];
  featured: boolean;
  publicationStatus: ContentStatus;
  displayOrder: number;
  seo: { title: string; description: string };
}

const mediaItemSchema = new Schema<ProjectMediaItem>(
  {
    id: { type: String, required: true, trim: true },
    kind: { type: String, enum: ['artwork', 'image', 'video'], required: true },
    alt: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true },
    aspect: { type: String, enum: ['wide', 'tall', 'square', 'portrait'], required: true },
    tone: { type: String, enum: ['buttermilk', 'blue', 'burgundy'], required: true },
    artworkVariant: { type: String, enum: ['weave', 'type', 'orbit', 'campaign', 'packaging', 'frame'] },
    artworkLabel: { type: String, trim: true },
    src: { type: String, trim: true },
    poster: { type: String, trim: true },
    cloudinaryPublicId: { type: String, trim: true },
  },
  { _id: false },
);

const verifiedResultSchema = new Schema<ProjectVerifiedResult>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    note: { type: String, trim: true },
  },
  { _id: false },
);

const projectSchema = new Schema<IProject>(
  {
    projectId: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    number: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    fullOverview: { type: String, required: true, trim: true },
    projectType: { type: String, enum: ['concept', 'personal', 'commercial'], required: true },
    typeLabel: { type: String, required: true, trim: true },
    clientName: { type: String, trim: true },
    industryId: { type: String, required: true, trim: true },
    categories: {
      type: [String],
      enum: [...PORTFOLIO_CATEGORIES],
      required: true,
      default: [],
    },
    relatedServiceIds: { type: [String], required: true, default: [] },
    challenge: { type: String, required: true, trim: true },
    strategy: { type: String, required: true, trim: true },
    designDirection: { type: String, required: true, trim: true },
    deliverables: { type: [String], required: true, default: [] },
    coverArtwork: {
      variant: { type: String, enum: ['weave', 'type', 'orbit', 'campaign', 'packaging', 'frame'], required: true },
      tone: { type: String, enum: ['buttermilk', 'blue', 'burgundy'], required: true },
      size: { type: String, enum: ['wide', 'tall', 'standard'], required: true },
      alt: { type: String, required: true, trim: true },
      caption: { type: String, required: true, trim: true },
      label: { type: String, trim: true },
    },
    gallery: { type: [mediaItemSchema], required: true, default: [] },
    verifiedResults: { type: [verifiedResultSchema], default: undefined },
    featured: { type: Boolean, default: false, required: true },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
    displayOrder: { type: Number, required: true, default: 0 },
    seo: {
      title: { type: String, required: true, trim: true },
      description: { type: String, required: true, trim: true },
    },
  },
  { timestamps: true, versionKey: false, collection: 'projects' },
);

projectSchema.index({ publicationStatus: 1, displayOrder: 1 });
projectSchema.index({ publicationStatus: 1, featured: 1, displayOrder: 1 });
projectSchema.index({ categories: 1 });

export const ProjectModel: Model<IProject> =
  (mongoose.models.Project as Model<IProject> | undefined) ?? mongoose.model<IProject>('Project', projectSchema, 'projects');
