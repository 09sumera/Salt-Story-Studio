'use client';

import { useEffect, useRef, useState } from 'react';
import { processStages as defaultProcessStages } from '@/data/process';
import { EditorialArtwork } from '@/components/EditorialArtwork';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';
import type { ProcessStage } from '@/types/pages';

export function ProcessJourney({ stages = defaultProcessStages }: { stages?: readonly ProcessStage[] }) {
  const processStages = stages.length ? stages : defaultProcessStages;
  const [activeId, setActiveId] = useState(processStages[0].id);
  const panelRef = useRef<HTMLElement>(null);
  const activeIndex = processStages.findIndex((stage) => stage.id === activeId);
  const active = processStages[activeIndex] ?? processStages[0];

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) return;
    const gsap = getGsap();
    const context = gsap.context(() => {
      gsap.fromTo(panel, { autoAlpha: 0.35, y: 12, clipPath: 'inset(0 0 8% 0)' }, {
        autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.42, ease: 'power2.out',
      });
    }, panel);
    return () => context.revert();
  }, [activeId]);

  return (
    <section className="process-journey" aria-label="Explore the six stages">
      <div className="process-journey__index">
        <p className="eyebrow">A considered way forward</p>
        <ol className="process-stage-list">
          {processStages.map((stage, index) => (
            <li key={stage.id} className={active.id === stage.id ? 'is-active' : undefined}>
              <button type="button" aria-pressed={active.id === stage.id} aria-controls="process-active-stage" onClick={() => setActiveId(stage.id)}>
                <span className="process-stage-list__number">{stage.number}</span>
                <span className="process-stage-list__name">{stage.name}</span>
                <span className="process-stage-list__mark" aria-hidden="true">{active.id === stage.id ? '—' : '↗'}</span>
              </button>
              <p>{stage.description}</p>
              {index < processStages.length - 1 && <span className="process-stage-list__thread" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="process-journey__hint">Select any stage to explore it.</p>
      </div>
      <article ref={panelRef} className="process-active-stage" id="process-active-stage" aria-live="polite" aria-atomic="true" data-process-stage={active.id}>
        <div className="process-active-stage__top"><span>{active.number} / 06</span><span>THE WORK IN MOTION</span></div>
        <EditorialArtwork variant={activeIndex + 1} label={active.name} />
        <div className="process-active-stage__copy">
          <p className="eyebrow">{active.prompt}</p>
          <h2 className="editorial">{active.name}<span>.</span></h2>
          <p>{active.description}</p>
        </div>
        <span className="process-active-stage__axis" aria-hidden="true">{active.number}</span>
      </article>
    </section>
  );
}
