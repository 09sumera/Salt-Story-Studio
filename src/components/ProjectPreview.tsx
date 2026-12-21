import Link from 'next/link';
import { ProjectArtwork } from '@/components/ProjectArtwork';
import type { ProjectRecord } from '@/types/projects';

export function ProjectPreview({ project, total = 3 }: { project: ProjectRecord; total?: number }) {
  return (
    <article className={`project-preview project-preview--${project.coverArtwork.size}`} data-stagger-item>
      <Link href={`/work/${project.slug}`} className="project-preview__link" aria-label={`Explore ${project.title}`}>
        <div className={`project-preview__art project-preview__art--${project.coverArtwork.tone}`} data-reveal="mask">
          <ProjectArtwork variant={project.coverArtwork.variant} label={project.coverArtwork.label} />
          <span className="project-preview__index">{project.number} <i>/</i> {String(total).padStart(2, '0')}</span>
          <span className="project-preview__note">{project.typeLabel}</span>
          <span className="project-preview__arrow" aria-hidden="true">&#8599;</span>
        </div>
        <div className="project-preview__caption">
          <div><p className="eyebrow">{project.categories.join(' · ')}</p><h3 className="editorial">{project.title}</h3></div>
          <span aria-hidden="true">{project.number}</span>
        </div>
      </Link>
    </article>
  );
}
