import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus } from '@/types/content';

export interface IFaq {
  faqId: string;
  question: string;
  answer: string;
  category?: string;
  displayOrder: number;
  publicationStatus: ContentStatus;
}

const faqSchema = new Schema<IFaq>(
  {
    faqId: { type: String, required: true, unique: true, trim: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    displayOrder: { type: Number, required: true, default: 0 },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
  },
  { timestamps: true, versionKey: false, collection: 'faqs' },
);

faqSchema.index({ publicationStatus: 1, displayOrder: 1 });

export const FaqModel: Model<IFaq> =
  (mongoose.models.Faq as Model<IFaq> | undefined) ?? mongoose.model<IFaq>('Faq', faqSchema, 'faqs');
