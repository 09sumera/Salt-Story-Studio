import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { PortfolioGallery } from '@/components/PortfolioGallery';
import { ProjectArtwork } from '@/components/ProjectArtwork';
import { loadFeaturedProjects, loadPublishedProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Work',
  description: 'A collection of ideas, identities, experiences and stories brought to life through creativity at Salt Story Studio.',
  openGraph: {
    title: 'Our Work | Salt Story Studio',
    description: 'Fresh from our kitchen. Conceptual and studio explorations across branding, design, social media and digital.',
    type: 'website',
  },
};

export default async function WorkPage() {
  const [publishedProjects, featuredProjects] = await Promise.all([
    loadPublishedProjects(),
    loadFeaturedProjects(),
  ]);

  return (
    <HomeMotion>
      <main id="main" className="work-page">
        <section className="work-hero tone-buttermilk">
          <div className="container work-hero__grid">
            <div className="work-hero__copy">
              <p className="eyebrow" data-reveal="type">Selected explorations / {String(publishedProjects.length).padStart(2, '0')} published</p>
              <h1 className="editorial" data-reveal="mask">Fresh from<br /><em>our kitchen.</em></h1>
              <p className="work-hero__lead" data-reveal="aside">A collection of ideas, identities, experiences and stories brought to life through creativity.</p>
              <p className="work-hero__disclosure">Currently showcasing conceptual exercises and personal studio studies while approved commercial case studies are prepared.</p>
            </div>
            <div className="work-hero__art" aria-hidden="true">
              <svg viewBox="0 0 540 440" fill="none">
                <path className="work-hero__ribbon" d="M24 318C128 32 232 396 322 142S442 360 518 68" />
                <path className="work-hero__axis" d="M20 220h500M270 20v400" />
                <circle cx="270" cy="220" r="68" />
                <circle cx="270" cy="220" r="6" />
              </svg>
              <span>01—0{publishedProjects.length}</span>
            </div>
          </div>
        </section>

        <section className="work-featured section-pad tone-blue" aria-labelledby="work-featured-title">
          <div className="container">
            <div className="work-section-head">
              <p className="section-index" data-reveal="type">01 / Featured studies</p>
              <h2 id="work-featured-title" className="editorial" data-reveal="mask">Ideas leading the table.</h2>
            </div>
            <div className="work-featured__grid" data-stagger>
              {featuredProjects.map((project, index) => (
                <article key={project.id} className={`work-featured__item work-featured__item--${index + 1}`} data-stagger-item>
                  <Link href={`/work/${project.slug}`} className="work-card__link" aria-label={`Open featured study: ${project.title}`}>
                    <div className={`work-featured__media project-preview__art--${project.coverArtwork.tone}`}>
                      <ProjectArtwork variant={project.coverArtwork.variant} label={project.coverArtwork.label} />
                      <span className="work-card__index" aria-hidden="true">{project.number} / {String(featuredProjects.length).padStart(2, '0')}</span>
                      <span className="work-card__type">{project.typeLabel}</span>
                      <span className="work-card__arrow" aria-hidden="true">↗</span>
                    </div>
                    <div className="work-featured__caption">
                      <p className="eyebrow">{project.categories.join(' · ')}</p>
                      <h3 className="editorial">{project.title}</h3>
                      <p>{project.shortDescription}</p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="work-archive section-pad tone-buttermilk" id="project-archive" aria-labelledby="work-archive-title">
          <div className="container">
            <div className="work-section-head">
              <p className="section-index" data-reveal="type">02 / Filter by discipline</p>
              <h2 id="work-archive-title" className="editorial" data-reveal="mask">Browse the full shelf.</h2>
            </div>
            <PortfolioGallery projects={publishedProjects} />
          </div>
        </section>

        <section className="page-closing section-pad tone-burgundy" aria-labelledby="work-closing-title">
          <div className="container page-closing__inner">
            <p className="eyebrow">Have a story ready to take shape?</p>
            <h2 id="work-closing-title" className="editorial">Let&apos;s cook something worth remembering.</h2>
            <div className="page-closing__actions">
              <Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link>
              <Link href="/services" className="text-link">Explore our services <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>
      </main>
    </HomeMotion>
  );
}
