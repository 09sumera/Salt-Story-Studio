import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus, ServiceSlug } from '@/types/content';
import type { KitchenTheme, KitchenVisual } from '@/data/kitchen-services';

export interface IService {
  serviceId: ServiceSlug;
  slug: ServiceSlug;
  title: string;
  heading: string;
  description: string;
  fullDescription: string;
  businessNeed: string;
  deliverables: string[];
  relatedServiceIds: ServiceSlug[];
  relatedIndustryIds: string[];
  seo: { title: string; description: string };
  displayOrder: number;
  publicationStatus: ContentStatus;
  visual: KitchenVisual;
  theme: KitchenTheme;
  position: { x: number; y: number };
  mobilePosition: { x: number; y: number };
}

const coordinateSchema = new Schema(
  { x: { type: Number, required: true }, y: { type: Number, required: true } },
  { _id: false },
);

const serviceSchema = new Schema<IService>(
  {
    serviceId: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    heading: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true, trim: true },
    businessNeed: { type: String, required: true, trim: true },
    deliverables: { type: [String], required: true, default: [] },
    relatedServiceIds: { type: [String], required: true, default: [] },
    relatedIndustryIds: { type: [String], required: true, default: [] },
    seo: {
      title: { type: String, required: true, trim: true },
      description: { type: String, required: true, trim: true },
    },
    displayOrder: { type: Number, required: true, default: 0 },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'published', required: true },
    visual: {
      type: String,
      enum: ['identity', 'social', 'content', 'graphic', 'digital', 'performance'],
      required: true,
    },
    theme: { type: String, enum: ['buttermilk', 'pastel-blue', 'burgundy'], required: true },
    position: { type: coordinateSchema, required: true },
    mobilePosition: { type: coordinateSchema, required: true },
  },
  { timestamps: true, versionKey: false, collection: 'services' },
);

serviceSchema.index({ publicationStatus: 1, displayOrder: 1 });

export const ServiceModel: Model<IService> =
  (mongoose.models.Service as Model<IService> | undefined) ?? mongoose.model<IService>('Service', serviceSchema, 'services');
