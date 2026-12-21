'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { EmberParticleFallback } from '@/components/three/EmberParticleSphere';

const EmberParticleSphere = dynamic(
  () => import('@/components/three/EmberParticleSphere').then((m) => m.EmberParticleSphere),
  { ssr: false, loading: () => <EmberParticleFallback variant="closing" /> },
);

export function ClosingCta() {
  return (
    <section className="closing-cta noir-closing section-pad" aria-labelledby="closing-title">
      <div className="container closing-cta__grid">
        <div className="closing-cta__inner">
          <p className="eyebrow" data-reveal="aside">A good story can start anywhere.</p>
          <h2 id="closing-title" className="editorial closing-cta__title" data-reveal="mask">
            Your brand.<br />Our ingredients.<br /><em>Something extraordinary.</em>
          </h2>
          <p className="closing-cta__copy" data-reveal="aside">
            Whether you&apos;re starting from scratch or ready for your next chapter, we&apos;d love to be part of your story.
          </p>
          <div className="closing-cta__actions" data-reveal="aside">
            <Link className="button button--solid button--pill" href="/contact">
              Let&apos;s Talk <span aria-hidden="true">&#8599;</span>
            </Link>
            <Link className="button button--ghost button--pill" href="/work">
              View Our Work <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>
        </div>

        <div className="closing-cta__orb" aria-hidden="true">
          <EmberParticleSphere variant="closing" />
        </div>
      </div>
    </section>
  );
}
