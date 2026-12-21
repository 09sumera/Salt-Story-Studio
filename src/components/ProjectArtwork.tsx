import type { ProjectArtworkVariant, ProjectMediaItem } from '@/types/projects';

export function ProjectArtwork({ variant, label }: { variant: ProjectArtworkVariant; label?: string }) {
  if (variant === 'weave') {
    return (
      <svg viewBox="0 0 760 520" aria-hidden="true" className="project-art project-art--weave">
        <path d="M-20 370C116 68 241 92 368 333S607 510 789 67" />
        <path d="M-40 316C101 64 235 66 358 282S604 445 793 116" />
        <path d="M-10 256C133 40 263 58 375 237S620 392 782 166" />
        <path d="M45 437C162 199 258 181 388 397S619 514 738 215" />
        <path d="M105 482C207 274 291 250 413 444S623 518 699 269" />
        <circle cx="575" cy="144" r="56" />
        <circle cx="575" cy="144" r="30" />
      </svg>
    );
  }
  if (variant === 'type') {
    return (
      <div className="project-type-art" aria-hidden="true">
        <span>say</span>
        <span>more</span>
        <i>less.</i>
        <b>{label ?? 'WORDS / 02'}</b>
      </div>
    );
  }
  if (variant === 'orbit') {
    return (
      <svg viewBox="0 0 760 520" aria-hidden="true" className="project-art project-art--orbit">
        <path d="M93 482C111 303 133 116 377 56s279 60 289 179-80 213-265 189S187 292 268 182s270-101 352 12" />
        <path d="M57 448c101-91 161-153 299-137s189 94 148 157-147 68-202 1-10-144 62-176 186-3 251 77" />
        <path d="M193 512c-10-120 36-256 177-300s242 22 251 110-82 154-181 129-102-114-42-156" />
        <path d="M0 253h760M380 0v520" />
        <circle cx="380" cy="253" r="11" />
      </svg>
    );
  }
  if (variant === 'campaign') {
    return (
      <div className="project-campaign-art" aria-hidden="true">
        <div className="project-campaign-art__card project-campaign-art__card--back">
          <span>BEAT 01</span>
          <strong>Mood</strong>
        </div>
        <div className="project-campaign-art__card project-campaign-art__card--mid">
          <span>BEAT 02</span>
          <strong>Story<br /><em>frame.</em></strong>
        </div>
        <div className="project-campaign-art__card project-campaign-art__card--front">
          <span>BEAT 03</span>
          <strong>Signal</strong>
          <i />
        </div>
      </div>
    );
  }
  if (variant === 'packaging') {
    return (
      <div className="project-packaging-art" aria-hidden="true">
        <div className="project-packaging-art__box">
          <div className="project-packaging-art__fold" />
          <div className="project-packaging-art__label">
            <span>NO. 05</span>
            <strong>Salt</strong>
            <small>PACKAGING STUDY</small>
          </div>
        </div>
        <div className="project-packaging-art__seal">
          <span>STD.</span>
        </div>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 760 520" aria-hidden="true" className="project-art project-art--frame">
      <rect x="82" y="72" width="596" height="376" fill="none" />
      <rect x="132" y="112" width="496" height="296" fill="none" strokeDasharray="8 10" />
      <path d="M253 72v376M507 72v376M82 197h596M82 323h596" opacity="0.45" />
      <circle cx="380" cy="260" r="68" className="project-art__lens" />
      <circle cx="380" cy="260" r="14" className="project-art__dot" />
      <path d="M62 110V52h58M698 110V52h-58M62 410v58h58M698 410v58h-58" className="project-art__corner" />
    </svg>
  );
}

export function ProjectMediaFrame({ item }: { item: ProjectMediaItem }) {
  return (
    <figure className={`case-gallery__item case-gallery__item--${item.aspect}`}>
      <div
        className={`case-gallery__media project-preview__art--${item.tone}`}
        role={item.kind === 'artwork' ? 'img' : undefined}
        aria-label={item.kind === 'artwork' ? item.alt : undefined}
      >
        {item.kind === 'image' && item.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.src} alt={item.alt} loading="lazy" />
        ) : item.kind === 'video' && item.src ? (
          <video controls playsInline preload="metadata" poster={item.poster} aria-label={item.alt}>
            <source src={item.src} />
          </video>
        ) : (
          <ProjectArtwork variant={item.artworkVariant ?? 'frame'} label={item.artworkLabel} />
        )}
        {item.artworkLabel && <span className="case-gallery__stamp" aria-hidden="true">{item.artworkLabel}</span>}
      </div>
      <figcaption>{item.caption}</figcaption>
    </figure>
  );
}
