'use client';

import { useEffect, useRef } from 'react';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';

const VISITED_KEY = 'salt-story-intro-seen-v2';

export function IntroLoader() {
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader || prefersReducedMotion()) return;

    try {
      if (window.sessionStorage.getItem(VISITED_KEY)) return;
      window.sessionStorage.setItem(VISITED_KEY, 'true');
    } catch {
      // Storage can be unavailable in private browsing; the one-time loader still runs.
    }

    const gsap = getGsap();
    const context = gsap.context(() => {
      const sequence = gsap.timeline();
      sequence
        .set(loader, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)' })
        .fromTo('[data-loader-glow]', { scale: 0.4, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.52, ease: 'power3.out' })
        .fromTo('[data-loader-mark]', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.36, ease: 'power3.out' }, '-=0.38')
        .fromTo('[data-loader-copy]', { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.38, ease: 'power3.out' }, '-=0.22')
        .fromTo('[data-loader-bar]', { scaleX: 0 }, { scaleX: 1, duration: 0.58, ease: 'power2.inOut' }, '-=0.32')
        .to(loader, { autoAlpha: 0, duration: 0.48, ease: 'power3.inOut', delay: 0.08 });
    }, loader);

    return () => context.revert();
  }, []);

  return (
    <div ref={loaderRef} className="intro-loader" aria-hidden="true">
      <div className="intro-loader__glow" data-loader-glow />
      <div className="intro-loader__inner">
        <span className="intro-loader__mark" data-loader-mark>S<i>/</i>S</span>
        <div className="intro-loader__mask">
          <p data-loader-copy>Adding a pinch of creativity…</p>
        </div>
        <div className="intro-loader__rail"><span data-loader-bar /></div>
      </div>
      <span className="intro-loader__index">SALT STORY STUDIO · BENGALURU</span>
    </div>
  );
}
