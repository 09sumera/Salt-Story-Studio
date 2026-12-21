'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectArtwork } from '@/components/ProjectArtwork';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';
import { ALL_PROJECTS_FILTER, filterProjectsByCategory, getCategoryCounts, PORTFOLIO_FILTERS, type PortfolioFilter } from '@/lib/projects';
import type { ProjectRecord } from '@/types/projects';

export function PortfolioGallery({ projects }: { projects: readonly ProjectRecord[] }) {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>(ALL_PROJECTS_FILTER);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);

  const counts = useMemo(() => getCategoryCounts(projects), [projects]);
  const visibleProjects = useMemo(() => filterProjectsByCategory(projects, activeFilter), [projects, activeFilter]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    const gsap = getGsap();
    const targets = grid.querySelectorAll<HTMLElement>('.work-card, .work-empty');
    if (!targets.length) return;
    const tween = gsap.fromTo(
      targets,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
    );
    return () => {
      tween.kill();
    };
  }, [activeFilter]);

  const announcement = visibleProjects.length
    ? `Showing ${visibleProjects.length} ${visibleProjects.length === 1 ? 'study' : 'studies'} for ${activeFilter}.`
    : `No published studies yet for ${activeFilter}.`;

  return (
    <div className="work-gallery-shell">
      <div className="work-filters" role="group" aria-label="Filter projects by category">
        {PORTFOLIO_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          const count = counts[filter];
          return (
            <button
              key={filter}
              type="button"
              className={`work-filter${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter)}
            >
              <span>{filter}</span>
              <i aria-hidden="true">{String(count).padStart(2, '0')}</i>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>

      <div className="work-grid-meta">
        <p>{activeFilter === ALL_PROJECTS_FILTER ? 'Complete published index' : `Filtered by ${activeFilter}`}</p>
        <span>{String(visibleProjects.length).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} studies</span>
      </div>

      <div ref={gridRef} className={`work-grid${visibleProjects.length === 0 ? ' is-empty' : ''}`}>
        {visibleProjects.length === 0 ? (
          <div className="work-empty" role="status">
            <p className="eyebrow">Coming soon</p>
            <h3 className="editorial">Nothing published in <em>{activeFilter}</em> yet.</h3>
            <p>We only publish approved commercial work or finished studio studies. Explore another discipline or check back as new projects are added.</p>
            <div className="work-empty__actions">
              <button type="button" className="button button--solid" onClick={() => setActiveFilter(ALL_PROJECTS_FILTER)}>
                View all projects <span aria-hidden="true">↗</span>
              </button>
              <Link className="text-link" href="/contact">Start a conversation <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        ) : (
          visibleProjects.map((project, index) => (
            <article key={project.id} className={`work-card work-card--${project.coverArtwork.size}${index % 3 === 1 ? ' work-card--offset' : ''}`}>
              <Link href={`/work/${project.slug}`} className="work-card__link" aria-label={`View case study: ${project.title}`}>
                <div className={`work-card__media project-preview__art--${project.coverArtwork.tone}`}>
                  <ProjectArtwork variant={project.coverArtwork.variant} label={project.coverArtwork.label} />
                  <span className="work-card__index" aria-hidden="true">{project.number}</span>
                  <span className="work-card__type">{project.typeLabel}</span>
                  <span className="work-card__arrow" aria-hidden="true">↗</span>
                </div>
                <div className="work-card__body">
                  <ul className="work-card__categories" aria-label="Project categories">
                    {project.categories.map((category) => <li key={category}>{category}</li>)}
                  </ul>
                  <h3 className="editorial">{project.title}</h3>
                  <p>{project.shortDescription}</p>
                </div>
              </Link>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
