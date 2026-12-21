'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { getGsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';
import { EmberParticleFallback } from '@/components/three/EmberParticleSphere';

const EmberParticleSphere = dynamic(
  () => import('@/components/three/EmberParticleSphere').then((m) => m.EmberParticleSphere),
  { ssr: false, loading: () => <EmberParticleFallback variant="hero" /> },
);

const marquee = 'BRANDING · STRATEGY · CONTENT · SOCIAL MEDIA · DESIGN · DIGITAL EXPERIENCES';

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const hero = heroRef.current;
    const ticker = marqueeRef.current;
    const reducedMotion = prefersReducedMotion();
    let observer: IntersectionObserver | undefined;
    if (ticker && !reducedMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => ticker.toggleAttribute('data-in-view', entry.isIntersecting),
        { threshold: 0 },
      );
      observer.observe(ticker);
    } else if (ticker && !reducedMotion) {
      ticker.setAttribute('data-in-view', 'true');
    }

    const onScroll = () => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!hero || reducedMotion) {
      return () => {
        window.removeEventListener('scroll', onScroll);
        observer?.disconnect();
      };
    }

    const gsap = getGsap();
    const context = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-line]',
        { yPercent: 112, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1.0, stagger: 0.1, ease: 'power4.out', delay: 0.12 },
      );
      gsap.fromTo(
        '[data-hero-detail]',
        { y: 16, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.09, ease: 'power3.out', delay: 0.42 },
      );
    }, hero);

    return () => {
      window.removeEventListener('scroll', onScroll);
      context.revert();
      observer?.disconnect();
      ticker?.removeAttribute('data-in-view');
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className="hero noir-hero" aria-labelledby="hero-title">
        <div className="noir-hero__sphere-wrap" aria-hidden="true">
          <EmberParticleSphere variant="hero" scrollProgress={scrollProgress} />
        </div>

        <div className="hero-grid container">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow" data-hero-detail>
              We blend strategy, design &amp; storytelling <span aria-hidden="true">·</span> Bengaluru, India
            </p>
            <h1 id="hero-title" className="editorial hero-title">
              <span className="hero-title__line"><span data-hero-line>Good brands.</span></span>
              <span className="hero-title__line"><span data-hero-line>Great stories.</span></span>
              <span className="hero-title__line hero-title__line--last">
                <span data-hero-line>A pinch of <em>salt.</em></span>
              </span>
            </h1>
            <p className="hero-description" data-hero-detail>
              We blend strategy, creativity, design and storytelling to build brands worth remembering.
            </p>
            <div className="hero-actions" data-hero-detail>
              <Link className="button button--solid button--pill" href="/contact">
                Let&apos;s Cook Something <span aria-hidden="true">&#8599;</span>
              </Link>
              <Link className="button button--ghost button--pill" href="/work">
                Explore Our Work <span aria-hidden="true">&#8600;</span>
              </Link>
            </div>
            <div className="hero-status" data-hero-detail>
              <span className="hero-status__dot" aria-hidden="true" />
              <span>Independent creative studio · Adding flavour to brands</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom container">
          <span>Scroll to explore</span>
          <span>01 <i>/</i> 06</span>
        </div>
      </section>

      <div ref={marqueeRef} className="marquee" role="group" aria-label={marquee}>
        <div className="marquee-track" aria-hidden="true">
          <span className="marquee-copy">{marquee}</span>
          <span className="marquee-separator">&#9679;</span>
          <span className="marquee-copy">{marquee}</span>
          <span className="marquee-separator">&#9679;</span>
          <span className="marquee-copy">{marquee}</span>
          <span className="marquee-separator">&#9679;</span>
        </div>
      </div>
    </>
  );
}
