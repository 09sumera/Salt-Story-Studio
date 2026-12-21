import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus } from '@/types/content';

export interface IMedia {
  mediaId: string;
  publicId?: string;
  url: string;
  secureUrl?: string;
  resourceType: 'image' | 'video' | 'raw' | 'svg';
  format?: string;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  folder?: string;
  tags: string[];
  source: 'cloudinary' | 'local';
  publicationStatus: ContentStatus;
}

const mediaSchema = new Schema<IMedia>(
  {
    mediaId: { type: String, required: true, unique: true, trim: true },
    publicId: { type: String, trim: true },
    url: { type: String, required: true, trim: true },
    secureUrl: { type: String, trim: true },
    resourceType: { type: String, enum: ['image', 'video', 'raw', 'svg'], required: true },
    format: { type: String, trim: true },
    width: { type: Number },
    height: { type: Number },
    alt: { type: String, required: true, trim: true },
    caption: { type: String, trim: true },
    folder: { type: String, trim: true },
    tags: { type: [String], default: [] },
    source: { type: String, enum: ['cloudinary', 'local'], required: true, default: 'local' },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'published', required: true },
  },
  { timestamps: true, versionKey: false, collection: 'media' },
);

mediaSchema.index({ publicationStatus: 1, resourceType: 1 });

export const MediaModel: Model<IMedia> =
  (mongoose.models.Media as Model<IMedia> | undefined) ?? mongoose.model<IMedia>('Media', mediaSchema, 'media');
