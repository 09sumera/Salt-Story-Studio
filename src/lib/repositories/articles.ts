import 'server-only';
import { connectToDatabase } from '@/lib/db';
import { ArticleModel, type IArticle } from '@/models/article';

export interface ArticleDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category?: string;
  tags: string[];
  authorName?: string;
  coverImage?: { url: string; alt: string; caption?: string; cloudinaryPublicId?: string };
  publishedAt?: string;
  seo: { title: string; description: string };
}

function mapArticle(doc: IArticle): ArticleDTO {
  return {
    id: doc.articleId,
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt,
    body: doc.body,
    ...(doc.category ? { category: doc.category } : {}),
    tags: [...(doc.tags ?? [])],
    ...(doc.authorName ? { authorName: doc.authorName } : {}),
    ...(doc.coverImage?.url
      ? {
          coverImage: {
            url: doc.coverImage.url,
            alt: doc.coverImage.alt,
            ...(doc.coverImage.caption ? { caption: doc.coverImage.caption } : {}),
            ...(doc.coverImage.cloudinaryPublicId ? { cloudinaryPublicId: doc.coverImage.cloudinaryPublicId } : {}),
          },
        }
      : {}),
    ...(doc.publishedAt ? { publishedAt: doc.publishedAt.toISOString() } : {}),
    seo: { title: doc.seo.title, description: doc.seo.description },
  };
}

export async function listPublishedArticles(): Promise<ArticleDTO[]> {
  await connectToDatabase();
  const docs = await ArticleModel.find({ publicationStatus: 'published' })
    .sort({ publishedAt: -1, displayOrder: 1 })
    .lean<IArticle[]>()
    .exec();
  return docs.map(mapArticle);
}

export async function getPublishedArticleBySlug(slug: string): Promise<ArticleDTO | null> {
  await connectToDatabase();
  const doc = await ArticleModel.findOne({ slug, publicationStatus: 'published' })
    .lean<IArticle | null>()
    .exec();
  return doc ? mapArticle(doc) : null;
}
