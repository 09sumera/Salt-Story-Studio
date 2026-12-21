import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HomeMotion } from '@/components/HomeMotion';
import { ProjectArtwork, ProjectMediaFrame } from '@/components/ProjectArtwork';
import { loadProjectBySlug, loadPublishedIndustries, loadPublishedProjects, loadPublishedServices } from '@/lib/content';
import { getNextProject } from '@/lib/projects';

type CaseStudyRouteProps = { params: Promise<{ slug: string }> };

const toneClass = { buttermilk: 'tone-buttermilk', blue: 'tone-blue', burgundy: 'tone-burgundy' } as const;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: CaseStudyRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadProjectBySlug(slug);
  if (!project) return { title: 'Project not found' };
  return {
    title: project.seo.title,
    description: project.seo.description,
    openGraph: {
      title: `${project.title} | Salt Story Studio`,
      description: project.seo.description,
      type: 'article',
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: CaseStudyRouteProps) {
  const { slug } = await params;
  const [project, allProjects, industriesList, servicesList] = await Promise.all([
    loadProjectBySlug(slug),
    loadPublishedProjects(),
    loadPublishedIndustries(),
    loadPublishedServices(),
  ]);
  if (!project) notFound();

  const industry = industriesList.find((item) => item.id === project.industryId);
  const relatedServices = project.relatedServiceIds
    .map((id) => servicesList.find((service) => service.id === id))
    .filter((service) => service !== undefined);
  const nextProject = getNextProject(project.slug, allProjects);
  const isConceptual = project.projectType !== 'commercial';

  return (
    <HomeMotion>
      <main id="main" className="case-study">
        <section className={`case-hero ${toneClass[project.coverArtwork.tone]}`} aria-labelledby="case-title">
          <div className="container">
            <div className="case-hero__top">
              <Link className="case-back" href="/work"><span aria-hidden="true">←</span> Back to Our Work</Link>
              <p className="case-badge">{isConceptual ? `${project.typeLabel} · Not a commercial client project` : project.typeLabel}</p>
            </div>
            <div className="case-hero__heading">
              <p className="eyebrow" data-reveal="type">{project.number} / Case study</p>
              <h1 id="case-title" className="editorial" data-reveal="mask">{project.title}<span>.</span></h1>
              <p className="case-hero__lead" data-reveal="aside">{project.shortDescription}</p>
            </div>
            <dl className="case-meta">
              <div>
                <dt>Client</dt>
                <dd>{project.clientName ?? 'Self-initiated studio study'}</dd>
              </div>
              <div>
                <dt>Industry</dt>
                <dd>{industry ? <Link href={`/industries#${industry.id}`}>{industry.name}</Link> : 'General brand context'}</dd>
              </div>
              <div>
                <dt>Categories</dt>
                <dd>{project.categories.join(', ')}</dd>
              </div>
              <div>
                <dt>Services</dt>
                <dd>{relatedServices.map((service) => service.title).join(' · ')}</dd>
              </div>
            </dl>
            <figure className="case-cover">
              <div
                className={`case-cover__media project-preview__art--${project.coverArtwork.tone}`}
                role="img"
                aria-label={project.coverArtwork.alt}
              >
                <ProjectArtwork variant={project.coverArtwork.variant} label={project.coverArtwork.label} />
              </div>
              <figcaption>{project.coverArtwork.caption}</figcaption>
            </figure>
          </div>
        </section>

        <section className="case-overview section-pad tone-buttermilk" aria-labelledby="case-overview-title">
          <div className="container case-overview__grid">
            <p className="section-index" data-reveal="type">01 / Overview</p>
            <div>
              <h2 id="case-overview-title" className="editorial" data-reveal="mask">Context &amp; brief.</h2>
              <p className="case-overview__body" data-reveal="aside">{project.fullOverview}</p>
              <div className="case-problem">
                <p className="eyebrow">Problem statement</p>
                <p>{project.challenge}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="case-direction section-pad tone-blue" aria-labelledby="case-direction-title">
          <div className="container">
            <div className="case-direction__head">
              <p className="section-index" data-reveal="type">02 / Thinking &amp; craft</p>
              <h2 id="case-direction-title" className="editorial" data-reveal="mask">How the idea took shape.</h2>
            </div>
            <div className="case-direction__grid">
              <article data-reveal="aside">
                <p className="eyebrow">Creative strategy</p>
                <p>{project.strategy}</p>
              </article>
              <article data-reveal="aside">
                <p className="eyebrow">Design direction</p>
                <p>{project.designDirection}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="case-deliverables section-pad tone-burgundy" aria-labelledby="case-deliverables-title">
          <div className="container case-deliverables__grid">
            <div>
              <p className="section-index" data-reveal="type">03 / Scope</p>
              <h2 id="case-deliverables-title" className="editorial" data-reveal="mask">Final deliverables.</h2>
            </div>
            <ol className="case-deliverables__list" data-stagger>
              {project.deliverables.map((item, index) => (
                <li key={item} data-stagger-item>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item}</h3>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {project.gallery.length > 0 && (
          <section className="case-gallery section-pad tone-buttermilk" aria-labelledby="case-gallery-title">
            <div className="container">
              <div className="case-gallery__head">
                <p className="section-index" data-reveal="type">04 / Visual study</p>
                <h2 id="case-gallery-title" className="editorial" data-reveal="mask">Frames &amp; explorations.</h2>
              </div>
              <div className="case-gallery__grid">
                {project.gallery.map((item) => <ProjectMediaFrame key={item.id} item={item} />)}
              </div>
            </div>
          </section>
        )}

        <section className="case-outcomes section-pad tone-blue" aria-labelledby="case-outcomes-title">
          <div className="container case-outcomes__grid">
            <div>
              <p className="section-index" data-reveal="type">05 / Outcomes</p>
              <h2 id="case-outcomes-title" className="editorial" data-reveal="mask">Verified results.</h2>
              {project.verifiedResults && project.verifiedResults.length > 0 ? (
                <dl className="case-results">
                  {project.verifiedResults.map((result) => (
                    <div key={result.label}>
                      <dt>{result.label}</dt>
                      <dd>{result.value}</dd>
                      {result.note && <p>{result.note}</p>}
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="case-results__empty">No commercial metrics are published for this {project.typeLabel.toLowerCase()}. Approved client results will appear only on verified commercial case studies.</p>
              )}
            </div>
            <div className="case-related-services">
              <p className="eyebrow">Related services</p>
              <ul>
                {relatedServices.map((service) => (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`}>
                      {service.title}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {nextProject && (
          <section className="case-next section-pad tone-buttermilk" aria-labelledby="case-next-title">
            <div className="container">
              <p className="eyebrow">Next study / {nextProject.number}</p>
              <Link href={`/work/${nextProject.slug}`} className="case-next__link">
                <h2 id="case-next-title" className="editorial">{nextProject.title}</h2>
                <span aria-hidden="true">↗</span>
              </Link>
              <p className="case-next__meta">{nextProject.typeLabel} · {nextProject.categories.join(', ')}</p>
            </div>
          </section>
        )}

        <section className="page-closing section-pad tone-burgundy" aria-labelledby="case-closing-title">
          <div className="container page-closing__inner">
            <p className="eyebrow">Start your own story</p>
            <h2 id="case-closing-title" className="editorial">Bring us your next brief.</h2>
            <div className="page-closing__actions">
              <Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link>
              <Link href="/work" className="text-link">All projects <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>
      </main>
    </HomeMotion>
  );
}
