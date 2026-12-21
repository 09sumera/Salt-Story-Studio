import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus, ServiceSlug } from '@/types/content';

export interface IIndustry {
  industryId: string;
  name: string;
  introduction: string;
  considerations: string;
  serviceSlugs: ServiceSlug[];
  displayOrder: number;
  publicationStatus: ContentStatus;
}

const industrySchema = new Schema<IIndustry>(
  {
    industryId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    introduction: { type: String, required: true, trim: true },
    considerations: { type: String, required: true, trim: true },
    serviceSlugs: { type: [String], required: true, default: [] },
    displayOrder: { type: Number, required: true, default: 0 },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'published', required: true },
  },
  { timestamps: true, versionKey: false, collection: 'industries' },
);

industrySchema.index({ publicationStatus: 1, displayOrder: 1 });

export const IndustryModel: Model<IIndustry> =
  (mongoose.models.Industry as Model<IIndustry> | undefined) ??
  mongoose.model<IIndustry>('Industry', industrySchema, 'industries');
