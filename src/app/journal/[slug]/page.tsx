import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadArticleBySlug } from '@/lib/content';

type ArticleRouteProps = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ArticleRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadArticleBySlug(slug);
  if (!article) return { title: 'Article not found' };
  return {
    title: article.seo.title,
    description: article.seo.description,
    openGraph: { title: article.title, description: article.seo.description, type: 'article' },
  };
}

export default async function JournalArticlePage({ params }: ArticleRouteProps) {
  const { slug } = await params;
  const article = await loadArticleBySlug(slug);
  if (!article) notFound();

  const paragraphs = article.body.split(/\n{2,}/).filter((p) => p.trim().length > 0);

  return (
    <main id="main" className="article-page">
      <section className="page-hero tone-buttermilk">
        <div className="container">
          <Link href="/journal" className="case-back">← Back to Journal</Link>
          <p className="eyebrow article-page__eyebrow">{article.category || 'Editorial'}{article.authorName ? ` · ${article.authorName}` : ''}</p>
          <h1 className="editorial page-hero__title">{article.title}</h1>
          <p className="page-hero__lead">{article.excerpt}</p>
        </div>
      </section>
      {article.coverImage?.url && (
        <section className="tone-blue article-page__media-wrap">
          <div className="container">
            <figure className="article-page__cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.coverImage.url} alt={article.coverImage.alt} />
              {article.coverImage.caption && <figcaption>{article.coverImage.caption}</figcaption>}
            </figure>
          </div>
        </section>
      )}
      <section className="section-pad tone-buttermilk">
        <div className="container article-page__body">
          {paragraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)}
        </div>
      </section>
      <section className="page-closing section-pad tone-burgundy">
        <div className="container page-closing__inner">
          <p className="eyebrow">Keep exploring</p>
          <h2 className="editorial">More stories in the making.</h2>
          <Link href="/journal" className="button button--light">Back to Journal ↗</Link>
        </div>
      </section>
    </main>
  );
}
