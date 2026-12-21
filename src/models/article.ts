import mongoose, { Schema, type Model } from 'mongoose';
import type { ContentStatus } from '@/types/content';

export interface IArticle {
  articleId: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category?: string;
  tags: string[];
  authorName?: string;
  coverImage?: {
    url: string;
    alt: string;
    caption?: string;
    cloudinaryPublicId?: string;
  };
  publicationStatus: ContentStatus;
  publishedAt?: Date;
  displayOrder: number;
  seo: { title: string; description: string };
}

const articleSchema = new Schema<IArticle>(
  {
    articleId: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    category: { type: String, trim: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, trim: true },
    coverImage: {
      url: { type: String, trim: true },
      alt: { type: String, trim: true },
      caption: { type: String, trim: true },
      cloudinaryPublicId: { type: String, trim: true },
    },
    publicationStatus: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
    publishedAt: { type: Date },
    displayOrder: { type: Number, required: true, default: 0 },
    seo: {
      title: { type: String, required: true, trim: true },
      description: { type: String, required: true, trim: true },
    },
  },
  { timestamps: true, versionKey: false, collection: 'articles' },
);

articleSchema.index({ publicationStatus: 1, publishedAt: -1, displayOrder: 1 });

export const ArticleModel: Model<IArticle> =
  (mongoose.models.Article as Model<IArticle> | undefined) ?? mongoose.model<IArticle>('Article', articleSchema, 'articles');
