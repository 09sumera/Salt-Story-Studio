'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';

export function HomeMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const gsap = getGsap();
    const context = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
        const kind = element.dataset.reveal;
        const from = kind === 'mask'
          ? { clipPath: 'inset(0 0 100% 0)', y: 24 }
          : kind === 'aside'
            ? { x: -42, autoAlpha: 0 }
            : kind === 'type'
              ? { y: 24, autoAlpha: 0, letterSpacing: '0.12em' }
              : { y: 30, autoAlpha: 0 };

        gsap.fromTo(element, from, {
          y: 0,
          x: 0,
          autoAlpha: 1,
          clipPath: 'inset(0 0 0% 0)',
          letterSpacing: kind === 'type' ? '-0.025em' : undefined,
          duration: kind === 'mask' ? 0.9 : 0.72,
          ease: kind === 'mask' ? 'power4.out' : 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 86%', once: true },
        });
      });

      root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
        if (!items.length) return;
        gsap.fromTo(items, { y: 26, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 82%', once: true },
        });
      });
    }, root);

    return () => context.revert();
  }, []);

  return <div ref={rootRef} className="home-motion-root">{children}</div>;
}
