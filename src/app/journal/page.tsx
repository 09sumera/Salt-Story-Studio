import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { loadPublishedArticles } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Notes, ideas and editorial essays from Salt Story Studio in Bengaluru, India.',
  openGraph: { title: 'Journal | Salt Story Studio', description: 'Notes, ideas and things we notice.', type: 'website' },
};

export default async function JournalPage() {
  const articles = await loadPublishedArticles();

  return (
    <HomeMotion>
      <main id="main" className="journal-page">
        <section className="page-hero tone-buttermilk">
          <div className="container">
            <p className="eyebrow" data-reveal="type">Journal / {String(articles.length).padStart(2, '0')} published</p>
            <h1 className="editorial page-hero__title" data-reveal="mask">Notes, ideas &amp;<br /><em>things we notice.</em></h1>
            <p className="page-hero__lead" data-reveal="aside">Observations on branding, creative strategy, design craft and visual storytelling.</p>
          </div>
        </section>

        <section className="section-pad tone-blue" aria-label="Published journal articles">
          <div className="container">
            {articles.length === 0 ? (
              <div className="journal-empty">
                <p className="eyebrow">Coming soon</p>
                <h2 className="editorial">First issues are in editorial review.</h2>
                <p>We publish essays and behind-the-scenes studies only after client and editorial approval. Explore our services or conceptual portfolio studies in the meantime.</p>
                <div className="page-closing__actions">
                  <Link href="/work" className="button button--solid">Explore Our Work <span aria-hidden="true">↗</span></Link>
                  <Link href="/services" className="text-link">View Services <span aria-hidden="true">↗</span></Link>
                </div>
              </div>
            ) : (
              <div className="journal-list" data-stagger>
                {articles.map((article, index) => (
                  <article key={article.id} className="journal-item" data-stagger-item>
                    <Link href={`/journal/${article.slug}`} className="journal-item__link">
                      <span className="journal-item__num">{String(index + 1).padStart(2, '0')}</span>
                      <div className="journal-item__content">
                        <p className="eyebrow">{article.category || 'Editorial'}{article.publishedAt ? ` · ${new Date(article.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</p>
                        <h2 className="editorial">{article.title}</h2>
                        <p>{article.excerpt}</p>
                      </div>
                      <span className="journal-item__arrow" aria-hidden="true">↗</span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </HomeMotion>
  );
}
