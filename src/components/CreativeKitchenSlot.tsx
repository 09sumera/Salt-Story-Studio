'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { getGsap } from '@/lib/gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { kitchenServices, type KitchenService, type KitchenTheme } from '@/data/kitchen-services';
import { KitchenArtwork } from '@/components/kitchen/KitchenArtwork';
import type { MorphShape } from '@/components/three/KitchenParticleMorph';
import type { ServiceSlug } from '@/types/content';

const KitchenParticleMorph = dynamic(
  () => import('@/components/three/KitchenParticleMorph').then((m) => m.KitchenParticleMorph),
  { ssr: false },
);

type KitchenPhase = 'overview' | 'hovered' | 'transitioning' | 'expanded' | 'switching' | 'returning';
interface KitchenInteraction {
  phase: KitchenPhase;
  selectedSlug: ServiceSlug | null;
  hoveredSlug: ServiceSlug | null;
  theme: KitchenTheme;
}

const initialInteraction: KitchenInteraction = {
  phase: 'overview', selectedSlug: null, hoveredSlug: null, theme: 'buttermilk',
};

const overviewPositions = (service: KitchenService, mobile: boolean) => mobile ? service.mobilePosition : service.position;

function WebPrototype({ onToggle, page }: { onToggle: () => void; page: number }) {
  return (
    <div className={`kitchen-prototype${page ? ' is-page-two' : ''}`}>
      <div className="kitchen-prototype__window"><i /><i /><i /><span>salt.studio / preview</span></div>
      <div className="kitchen-prototype__content">
        <p className="eyebrow">A digital place to begin</p>
        <h4 className="editorial">{page ? <>A story<br/><em>in progress.</em></> : <>Make room<br/>for <em>good ideas.</em></>}</h4>
        <button type="button" onClick={onToggle} className="kitchen-prototype__button">
          {page ? 'Return to the home view' : 'Open the next page'} <span aria-hidden="true">&#8599;</span>
        </button>
        <div className="kitchen-prototype__shapes" aria-hidden="true"><i /><i /><i /></div>
      </div>
    </div>
  );
}

export function CreativeKitchenSlot() {
  const [interaction, setInteraction] = useState<KitchenInteraction>(initialInteraction);
  const [prototypePage, setPrototypePage] = useState(0);
  const interactionRef = useRef(interaction);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const objectRefs = useRef(new Map<ServiceSlug, HTMLButtonElement>());
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const transitionIdRef = useRef(0);
  const activeSlugRef = useRef<ServiceSlug | null>(null);
  const focusReturnSlugRef = useRef<ServiceSlug | null>(null);
  const closingRef = useRef(false);

  const selected = kitchenServices.find((service) => service.slug === interaction.selectedSlug) ?? null;

  useEffect(() => { interactionRef.current = interaction; }, [interaction]);

  const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

  const getPositions = (selectedSlug: ServiceSlug | null) => {
    const mobile = isMobile();
    const size = stageRef.current?.getBoundingClientRect();
    const width = size?.width ?? 1200;
    const height = size?.height ?? (mobile ? 980 : 720);

    if (!selectedSlug) {
      return new Map(kitchenServices.map((service) => {
        return [service.slug, { x: 0, y: 0, scale: 1, opacity: 1 }] as const;
      }));
    }

    const others = kitchenServices.filter((service) => service.slug !== selectedSlug);
    const desktopRail = [0.07, 0.18, 0.29, 0.40, 0.51];
    const mobileRail = [0.27, 0.73, 0.27, 0.73, 0.5];
    return new Map(kitchenServices.map((service) => {
      if (service.slug === selectedSlug) {
        const base = overviewPositions(service, mobile);
        return [service.slug, mobile
          ? { x: -((base.x - 0.5) * width), y: -height * 0.25 - (base.y - 0.5) * height, scale: 1.05, opacity: 1 }
          : { x: -width * 0.21 - (base.x - 0.5) * width, y: -(base.y - 0.5) * height, scale: 1.28, opacity: 1 }] as const;
      }
      const index = others.findIndex((item) => item.slug === service.slug);
      const base = overviewPositions(service, mobile);
      const baseX = (base.x - 0.5) * width;
      const baseY = (base.y - 0.5) * height;
      if (mobile) {
        const row = Math.floor(index / 2);
        return [service.slug, { x: (mobileRail[index] - 0.5) * width - baseX, y: height * (row === 0 ? 0.28 : 0.37) - baseY, scale: 0.49, opacity: 0.76 }] as const;
      }
      return [service.slug, { x: (desktopRail[index] - 0.5) * width - baseX, y: height * 0.39 - baseY, scale: 0.43, opacity: 0.55 }] as const;
    }));
  };

  const setPositions = (selectedSlug: ServiceSlug | null, animate: boolean, token?: number, finalPhase?: KitchenPhase) => {
    const gsap = getGsap();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) animate = false;
    const positions = getPositions(selectedSlug);
    const nodes = [...objectRefs.current.entries()];
    timelineRef.current?.kill();

    if (!animate) {
      nodes.forEach(([slug, node]) => {
        const position = positions.get(slug);
        if (position) gsap.set(node, { xPercent: -50, yPercent: -50, x: position.x, y: position.y, scale: position.scale, autoAlpha: position.opacity });
      });
      if (panelRef.current) gsap.set(panelRef.current, { autoAlpha: selectedSlug ? 1 : 0, y: 0, clearProps: 'clipPath' });
      if (token === transitionIdRef.current && finalPhase === 'overview') {
        activeSlugRef.current = null;
        closingRef.current = false;
        setInteraction({ ...initialInteraction });
        const returnSlug = focusReturnSlugRef.current;
        focusReturnSlugRef.current = null;
        if (returnSlug) requestAnimationFrame(() => objectRefs.current.get(returnSlug)?.focus({ preventScroll: true }));
      } else if (token === transitionIdRef.current && finalPhase) {
        setInteraction((current) => ({ ...current, phase: finalPhase }));
      }
      return;
    }

    const timeline = gsap.timeline({
      defaults: { duration: 0.78, ease: 'power3.inOut' },
      onComplete: () => {
        if (token !== transitionIdRef.current) return;
        if (finalPhase === 'overview') {
          activeSlugRef.current = null;
          closingRef.current = false;
          setInteraction({ ...initialInteraction });
          const returnSlug = focusReturnSlugRef.current;
          focusReturnSlugRef.current = null;
          if (returnSlug) requestAnimationFrame(() => objectRefs.current.get(returnSlug)?.focus({ preventScroll: true }));
          return;
        }
        if (finalPhase) setInteraction((current) => ({ ...current, phase: finalPhase }));
      },
    });

    nodes.forEach(([slug, node]) => {
      const position = positions.get(slug);
      if (!position) return;
      timeline.to(node, {
        xPercent: -50, yPercent: -50, x: position.x, y: position.y,
        scale: position.scale, autoAlpha: position.opacity,
        duration: selectedSlug ? 0.82 : 0.7,
        ease: selectedSlug ? 'power3.inOut' : 'power3.out',
      }, 0);
    });

    if (panelRef.current) {
      if (selectedSlug) {
        timeline.fromTo(panelRef.current,
          { autoAlpha: 0, y: 22, clipPath: 'inset(0 0 8% 0)' },
          { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.68, ease: 'power3.out' },
          0.12,
        );
      } else {
        timeline.to(panelRef.current, { autoAlpha: 0, y: 15, duration: 0.35, ease: 'power2.in' }, 0);
      }
    }

    timelineRef.current = timeline;
  };

  const selectService = (slug: ServiceSlug) => {
    if (interactionRef.current.phase === 'returning' && closingRef.current) closingRef.current = false;
    if (activeSlugRef.current === slug) return;

    const hadSelection = activeSlugRef.current !== null;
    activeSlugRef.current = slug;
    focusReturnSlugRef.current = slug;
    const service = kitchenServices.find((item) => item.slug === slug);
    if (!service) return;

    const token = ++transitionIdRef.current;
    setPrototypePage(0);
    setInteraction({ phase: hadSelection ? 'switching' : 'transitioning', selectedSlug: slug, hoveredSlug: null, theme: service.theme });
    requestAnimationFrame(() => {
      if (token !== transitionIdRef.current) return;
      if (!hadSelection && !isMobile()) panelRef.current?.focus({ preventScroll: true });
      setPositions(slug, true, token, 'expanded');
    });
  };

  const closeSelection = () => {
    const slug = activeSlugRef.current;
    if (!slug || closingRef.current) return;
    closingRef.current = true;
    focusReturnSlugRef.current = slug;
    const token = ++transitionIdRef.current;
    setInteraction({ phase: 'returning', selectedSlug: slug, hoveredSlug: null, theme: 'buttermilk' });
    requestAnimationFrame(() => {
      if (token !== transitionIdRef.current) return;
      setPositions(null, true, token, 'overview');
    });
  };

  const closeRef = useRef(closeSelection);
  useEffect(() => { closeRef.current = closeSelection; });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activeSlugRef.current) {
        event.preventDefault();
        closeRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const gsap = getGsap();
    const context = gsap.context(() => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo('[data-kitchen-heading]',
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: section, start: 'top 82%', once: true } },
        );
        gsap.fromTo('[data-object-art]',
          { scale: 0.9, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: stage, start: 'top 78%', once: true } },
        );
      }
      ScrollTrigger.create({
        trigger: section, start: 'top 95%', end: 'bottom 5%',
        onToggle: (self) => section.toggleAttribute('data-in-view', self.isActive),
      });
    }, section);

    const onResize = () => {
      const current = interactionRef.current;
      timelineRef.current?.kill();
      setPositions(current.selectedSlug, false);
      if (current.phase === 'transitioning' || current.phase === 'switching') {
        setInteraction((value) => ({ ...value, phase: value.selectedSlug ? 'expanded' : 'overview' }));
      }
    };
    window.addEventListener('resize', onResize);

    setPositions(null, false);
    return () => {
      window.removeEventListener('resize', onResize);
      timelineRef.current?.kill();
      context.revert();
    };
    // setPositions uses the mount's stage and object refs for this setup effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setHovered = (slug: ServiceSlug | null) => {
    setInteraction((current) => ({
      ...current,
      hoveredSlug: slug,
      phase: current.selectedSlug ? current.phase : slug ? 'hovered' : 'overview',
    }));
  };

  return (
    <section
      ref={sectionRef}
      className="kitchen-interactive section-pad"
      id="creative-kitchen"
      aria-labelledby="kitchen-title"
      data-theme={interaction.theme}
      data-kitchen-phase={interaction.phase}
      data-selected-service={interaction.selectedSlug ?? undefined}
    >
      <div className="container kitchen-interactive__container">
        <div className="kitchen-interactive__intro">
          <p className="eyebrow" data-kitchen-heading>02 / The creative kitchen</p>
          <p className="kitchen-interactive__instruction" data-kitchen-heading>Explore in any order. Click, tap, or press Enter.<span> Press Escape to return.</span></p>
        </div>

        <div ref={stageRef} className={`kitchen-stage${selected ? ' kitchen-stage--focused' : ''}`} data-service-theme={selected?.theme ?? 'none'}>
          <KitchenParticleMorph shape={((selected?.visual ?? kitchenServices.find((s) => s.slug === interaction.hoveredSlug)?.visual ?? 'overview') as MorphShape)} />
          <div className="kitchen-typography" data-kitchen-heading>
            <p className="kitchen-typography__overline">A studio for good ideas</p>
            <h2 id="kitchen-title" className="editorial">What&apos;s<br/><em>cooking?</em></h2>
            <p className="kitchen-typography__support">Great brands aren&apos;t made with just one ingredient.</p>
            {!selected && <p className="kitchen-typography__hint">Pick a thread. See where it leads <span aria-hidden="true">&#8599;</span></p>}
          </div>

          <div className="kitchen-object-plane" role="group" aria-label="Six creative services to explore">
            {kitchenServices.map((service, index) => {
              const position = service.position;
              const mobilePosition = service.mobilePosition;
              const isSelected = interaction.selectedSlug === service.slug;
              const isHovered = interaction.hoveredSlug === service.slug;
              return (
                <button
                  key={service.slug}
                  ref={(node) => { if (node) objectRefs.current.set(service.slug, node); else objectRefs.current.delete(service.slug); }}
                  type="button"
                  className={`kitchen-object kitchen-object--${service.visual}${isSelected ? ' is-selected' : ''}${isHovered ? ' is-hovered' : ''}`}
                  style={{
                    '--object-x': `${position.x * 100}%`, '--object-y': `${position.y * 100}%`,
                    '--object-x-mobile': `${mobilePosition.x * 100}%`, '--object-y-mobile': `${mobilePosition.y * 100}%`,
                    '--object-index': index,
                  } as CSSProperties}
                  aria-label={`Explore ${service.title}`}
                  aria-pressed={isSelected}
                  tabIndex={selected && !isSelected ? -1 : 0}
                  onClick={() => selectService(service.slug)}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse' && !activeSlugRef.current) setHovered(service.slug); }}
                  onPointerLeave={() => { if (!activeSlugRef.current) setHovered(null); }}
                  onFocus={() => setHovered(service.slug)}
                  onBlur={() => { if (!activeSlugRef.current) setHovered(null); }}
                  data-kitchen-object={service.slug}
                  data-object-art
                >
                  <span className="kitchen-object__art"><KitchenArtwork visual={service.visual}/></span>
                  <span className="kitchen-object__label"><span>0{index + 1}</span>{service.title}</span>
                  <span className="kitchen-object__discover" aria-hidden="true">Explore <i>&#8599;</i></span>
                </button>
              );
            })}
          </div>

          {selected && (
            <aside ref={panelRef} className={`kitchen-service-panel kitchen-service-panel--${selected.visual}`} aria-labelledby="kitchen-service-title" aria-live="polite" tabIndex={-1}>
              <div className="kitchen-service-panel__top">
                <p className="eyebrow">{String(kitchenServices.findIndex((service) => service.slug === selected.slug) + 1).padStart(2, '0')} / 06 &nbsp; Creative service</p>
                <button type="button" className="kitchen-service-panel__close" onClick={closeSelection}><span>Back to the kitchen</span><i aria-hidden="true">&#8599;</i></button>
              </div>
              <h3 id="kitchen-service-title" className="editorial">{selected.title}</h3>
              <p className="kitchen-service-panel__description">{selected.description}</p>
              <p className="kitchen-service-panel__label">A few things we can bring together</p>
              <ul className="kitchen-deliverables">
                {selected.deliverables.slice(0, 4).map((deliverable, index) => <li key={deliverable}><span>0{index + 1}</span>{deliverable}</li>)}
              </ul>
              {selected.visual === 'digital' && <WebPrototype page={prototypePage} onToggle={() => setPrototypePage((page) => page ? 0 : 1)} />}
              <nav className="kitchen-switcher" aria-label="Switch creative service">
                {kitchenServices.map((service, index) => (
                  <button key={service.slug} type="button" aria-pressed={selected.slug === service.slug} onClick={() => selectService(service.slug)}>
                    <span>0{index + 1}</span>{service.title}
                  </button>
                ))}
              </nav>
              <Link className="button kitchen-service-panel__link" href={`/services/${selected.slug}`}>Explore the service <span aria-hidden="true">&#8599;</span></Link>
            </aside>
          )}

          <span className="kitchen-stage__frame-note" aria-hidden="true">SALT STORY STUDIO / OPEN STUDIO</span>
        </div>
        <p className="kitchen-interactive__live sr-only" aria-live="polite" aria-atomic="true">
          {selected ? `${selected.title} selected. ${selected.description}` : interaction.phase === 'overview' ? 'Creative Kitchen overview. Six services available to explore.' : ''}
        </p>
      </div>
    </section>
  );
}
