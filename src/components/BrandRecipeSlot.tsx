'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { kitchenServices, type KitchenService } from '@/data/kitchen-services';
import { KitchenArtwork } from '@/components/kitchen/KitchenArtwork';
import { createBrandRecipe, decodeBrandRecipe, encodeBrandRecipe, formatBrandRecipeText, getBrandRecipeSnapshot, getServerBrandRecipeSnapshot, subscribeToBrandRecipe, toggleServiceId, writeBrandRecipe } from '@/lib/brand-recipe';
import type { ServiceSlug } from '@/types/content';
import { getGsap } from '@/lib/gsap';
import { AmbientStarfield } from '@/components/three/AmbientStarfield';

const baseAngle = -Math.PI / 2;

function compositionPositions(services: readonly KitchenService[], width: number, height: number) {
  const count = services.length;
  if (!count) return new Map<ServiceSlug, { x: number; y: number; rotation: number; scale: number }>();
  const radiusX = count === 2 ? width * 0.22 : count === 3 ? width * 0.28 : width * 0.32;
  const radiusY = count === 2 ? height * 0.2 : count === 3 ? height * 0.23 : height * 0.27;
  const scale = count === 1 ? 0.92 : count === 2 ? 0.76 : count === 3 ? 0.7 : count === 4 ? 0.62 : count === 5 ? 0.56 : 0.51;
  return new Map(services.map((service, index) => {
    if (count === 1) return [service.slug, { x: 0, y: 0, rotation: -3, scale }] as const;
    const angle = baseAngle + index * (Math.PI * 2 / count);
    const stagger = index % 2 ? 1 : -1;
    return [service.slug, {
      x: Math.cos(angle) * radiusX,
      y: Math.sin(angle) * radiusY,
      rotation: stagger * (4 + index * 1.5),
      scale,
    }] as const;
  }));
}

function IngredientMark({ visual }: { visual: KitchenService['visual'] }) {
  if (visual === 'identity') return <span className="recipe-ingredient__mark recipe-mark--identity" aria-hidden="true">S</span>;
  if (visual === 'social') return <span className="recipe-ingredient__mark recipe-mark--social" aria-hidden="true"><i/><i/><i/></span>;
  if (visual === 'content') return <span className="recipe-ingredient__mark recipe-mark--content" aria-hidden="true"><i/></span>;
  if (visual === 'graphic') return <span className="recipe-ingredient__mark recipe-mark--graphic" aria-hidden="true"><i/><i/></span>;
  if (visual === 'digital') return <span className="recipe-ingredient__mark recipe-mark--digital" aria-hidden="true"><i/></span>;
  return <span className="recipe-ingredient__mark recipe-mark--performance" aria-hidden="true"><i/><i/><i/></span>;
}

export function BrandRecipeSlot() {
  const storedSnapshot = useSyncExternalStore(subscribeToBrandRecipe, getBrandRecipeSnapshot, getServerBrandRecipeSnapshot);
  const selectedIds = useMemo(() => decodeBrandRecipe(storedSnapshot), [storedSnapshot]);
  const [exitingIds, setExitingIds] = useState<ServiceSlug[]>([]);
  const [copyFeedback, setCopyFeedback] = useState('');
  const idsRef = useRef(selectedIds);
  const stageRef = useRef<HTMLDivElement>(null);
  const objectRefs = useRef(new Map<ServiceSlug, HTMLDivElement>());
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recipe = useMemo(() => createBrandRecipe(selectedIds), [selectedIds]);

  useEffect(() => {
    idsRef.current = selectedIds;
    const canonical = encodeBrandRecipe(selectedIds);
    if (getBrandRecipeSnapshot() === storedSnapshot && storedSnapshot !== canonical) writeBrandRecipe(selectedIds);
  }, [selectedIds, storedSnapshot]);

  useLayoutEffect(() => {
    if (!stageRef.current) return;
    const stage = stageRef.current;
    const gsap = getGsap();
    const bounds = stage.getBoundingClientRect();
    const activeServices = kitchenServices.filter((service) => selectedIds.includes(service.slug));
    const positions = compositionPositions(activeServices, bounds.width, bounds.height);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timelineRef.current?.kill();

    if (reducedMotion) {
      activeServices.forEach((service) => {
        const node = objectRefs.current.get(service.slug);
        const position = positions.get(service.slug);
        if (node && position) gsap.set(node, { x: position.x, y: position.y, rotation: position.rotation, scale: position.scale, autoAlpha: 1 });
      });
      exitingIds.forEach((slug) => {
        const node = objectRefs.current.get(slug);
        if (node) gsap.set(node, { autoAlpha: 0, scale: 0.5 });
      });
      if (exitingIds.length) requestAnimationFrame(() => setExitingIds((current) => current.filter((slug) => selectedIds.includes(slug))));
      return;
    }

    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => {
      setExitingIds((current) => current.filter((slug) => selectedIds.includes(slug)));
    } });
    activeServices.forEach((service, index) => {
      const node = objectRefs.current.get(service.slug);
      const position = positions.get(service.slug);
      if (!node || !position) return;
      timeline.to(node, { ...position, autoAlpha: 1, duration: 0.58 }, index === 0 ? 0 : 0.035 * index);
    });
    exitingIds.forEach((slug) => {
      if (selectedIds.includes(slug)) return;
      const node = objectRefs.current.get(slug);
      if (node) timeline.to(node, { x: '+=28', y: '-=24', rotation: '+=12', scale: 0.42, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, 0);
    });
    timelineRef.current = timeline;
  }, [exitingIds, selectedIds]);

  useEffect(() => {
    const onResize = () => {
      timelineRef.current?.kill();
      const stage = stageRef.current;
      if (!stage) return;
      const bounds = stage.getBoundingClientRect();
      const positions = compositionPositions(recipe.services, bounds.width, bounds.height);
      const gsap = getGsap();
      positions.forEach((position, slug) => {
        const node = objectRefs.current.get(slug);
        if (node) gsap.to(node, { ...position, duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.3, overwrite: true });
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [recipe.services, selectedIds]);

  useEffect(() => () => {
    timelineRef.current?.kill();
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
  }, []);

  const persistNow = (ids: readonly ServiceSlug[]) => {
    idsRef.current = [...ids];
    writeBrandRecipe(ids);
  };

  const toggle = (slug: ServiceSlug) => {
    const wasSelected = idsRef.current.includes(slug);
    const next = toggleServiceId(idsRef.current, slug);
    setExitingIds((current) => current.filter((id) => id !== slug));
    if (wasSelected) setExitingIds((current) => current.includes(slug) ? current : [...current, slug]);
    idsRef.current = next;
    persistNow(next);
    setCopyFeedback('');
  };

  const reset = () => {
    const current = idsRef.current;
    if (!current.length) return;
    setExitingIds((previous) => [...new Set([...previous, ...current])]);
    idsRef.current = [];
    persistNow([]);
    setCopyFeedback('');
  };

  const copyRecipe = async () => {
    const currentRecipe = createBrandRecipe(idsRef.current);
    try {
      await navigator.clipboard.writeText(formatBrandRecipeText(currentRecipe));
      setCopyFeedback('Your brand recipe was copied.');
    } catch {
      setCopyFeedback('Copy is unavailable here. Your recipe is still saved in this browser.');
    }
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setCopyFeedback(''), 4500);
  };

  const visibleIds = [...new Set([...selectedIds, ...exitingIds])];
  const selected = new Set(selectedIds);

  return (
    <section className="recipe-builder section-pad noir-section" id="build-your-brand" aria-labelledby="recipe-title" data-recipe-ready="true">
      <AmbientStarfield density={75} />
      <div className="container recipe-builder__container">
        <header className="recipe-builder__heading">
          <p className="eyebrow section-index">05 / Build your brand</p>
          <h2 id="recipe-title" className="editorial">Every brand needs a different recipe. <em>What&apos;s yours?</em></h2>
          <p className="recipe-builder__instruction">Choose the creative ingredients your brand needs. Select as many as you like; you can change your mix at any time.</p>
        </header>

        <div className="recipe-builder__layout">
          <div className="recipe-builder__controls">
            <div className="recipe-builder__controls-top">
              <p className="eyebrow">Choose your ingredients</p>
              <span className="recipe-builder__count" aria-live="polite" aria-atomic="true">{recipe.count}<i>/06</i></span>
            </div>
            <ul className="recipe-ingredient-list" aria-label="Creative services">
              {kitchenServices.map((service, index) => {
                const isSelected = selected.has(service.slug);
                return (
                  <li key={service.slug}>
                    <button type="button" className={`recipe-ingredient${isSelected ? ' is-selected' : ''}`} aria-pressed={isSelected} aria-label={`${isSelected ? 'Remove' : 'Add'} ${service.title} ${isSelected ? 'from' : 'to'} your brand recipe`} onClick={() => toggle(service.slug)}>
                      <span className="recipe-ingredient__number">0{index + 1}</span>
                      <IngredientMark visual={service.visual}/>
                      <span className="recipe-ingredient__name">{service.title}</span>
                      <span className="recipe-ingredient__state" aria-hidden="true">{isSelected ? '−' : '+'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button className="recipe-builder__reset" type="button" onClick={reset} disabled={recipe.count === 0}>Reset the recipe <span aria-hidden="true">↺</span></button>
          </div>

          <div className="recipe-builder__result">
            <div
              className={`recipe-canvas${recipe.count ? ' has-ingredients' : ' is-empty'}`}
              data-count={recipe.count}
              ref={stageRef}
              role="img"
              aria-label={recipe.count ? `Abstract brand recipe composition with ${recipe.services.map((service) => service.title).join(', ')}` : 'Incomplete abstract brand canvas'}
              onPointerMove={(event) => {
                if (event.pointerType !== 'mouse') return;
                const bounds = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty('--recipe-pointer-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 12}px`);
                event.currentTarget.style.setProperty('--recipe-pointer-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 12}px`);
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--recipe-pointer-x', '0px');
                event.currentTarget.style.setProperty('--recipe-pointer-y', '0px');
              }}
            >
              <svg className="recipe-canvas__threads" viewBox="0 0 600 520" fill="none" aria-hidden="true">
                <path d="M42 280C120 89 236 70 296 178s173 194 253 57"/>
                <path d="M65 395c117-137 210-135 274-10s108 74 192-34"/>
                <path d="M298 29c-39 105-35 183 28 232s95 117 53 225"/>
              </svg>
              <div className="recipe-canvas__seed" aria-hidden="true"><span>S</span><i/></div>
              {visibleIds.map((slug) => {
                const service = kitchenServices.find((item) => item.slug === slug);
                if (!service) return null;
                return (
                  <div key={slug} ref={(node) => { if (node) objectRefs.current.set(slug, node); else objectRefs.current.delete(slug); }} className={`recipe-object recipe-object--${service.visual}${selected.has(slug) ? ' is-selected' : ' is-exiting'}`} data-recipe-object={slug} aria-hidden="true">
                    <span className="recipe-object__art"><KitchenArtwork visual={service.visual}/></span>
                    <span className="recipe-object__name">{service.title}</span>
                  </div>
                );
              })}
              {recipe.count === 0 && <div className="recipe-canvas__empty"><span>YOUR BRAND</span><p>A good story<br/><em>starts somewhere.</em></p><i>Pick your first ingredient</i></div>}
              <span className="recipe-canvas__signature" aria-hidden="true">A LITTLE SALT / A BETTER STORY</span>
            </div>

            <div className="recipe-summary" aria-live="polite" aria-atomic="true">
              <div className="recipe-summary__heading"><p className="eyebrow">Your brand recipe</p><span>{recipe.count} ingredient{recipe.count === 1 ? '' : 's'}</span></div>
              <p className="recipe-summary__intro" key={recipe.introduction}>{recipe.introduction}</p>
              {recipe.count > 0 && <ul className="recipe-summary__items">{recipe.services.map((service) => <li key={service.slug}><span>{service.title}</span><p>{service.description}</p></li>)}</ul>}
              <div className="recipe-summary__actions">
                <Link className="button button--solid button--sweep" href="/contact" onClick={() => persistNow(idsRef.current)}>Let&apos;s Cook Something Together. <span aria-hidden="true">↗</span></Link>
                <button type="button" className="recipe-copy" onClick={copyRecipe} disabled={recipe.count === 0}>Copy my recipe <span aria-hidden="true">↗</span></button>
              </div>
              <p className="recipe-summary__feedback" aria-live="polite" aria-atomic="true">{copyFeedback}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
