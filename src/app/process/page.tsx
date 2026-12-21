import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { ProcessJourney } from '@/components/ProcessJourney';
import { loadSiteSettings } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Process',
  description: 'Explore the Salt Story Studio process: discover, strategise, create, refine, launch and grow.',
  openGraph: { title: 'Our Process | Salt Story Studio', description: 'A thoughtful creative process, from discovery through launch and growth.', type: 'website' },
};

export default async function ProcessPage() {
  const settings = await loadSiteSettings();
  return (
    <HomeMotion>
      <main id="main" className="process-page">
        <section className="process-hero tone-buttermilk">
          <div className="container process-hero__grid">
            <p className="eyebrow" data-reveal="type">A little structure / A lot of room for good ideas</p>
            <h1 className="editorial" data-reveal="mask">Here&apos;s how<br/><em>we cook.</em></h1>
            <p className="process-hero__copy" data-reveal="aside">Good work takes a clear point of view and the space to make it better. Here&apos;s the journey we take together.</p>
            <span className="process-hero__stamp" aria-hidden="true">01—06<br/>IN GOOD<br/>COMPANY</span>
          </div>
        </section>
        <section className="process-body section-pad tone-blue" aria-labelledby="process-journey-title">
          <div className="container">
            <header className="process-body__heading"><p className="section-index" data-reveal="type">01 / The journey</p><h2 id="process-journey-title" className="editorial section-heading" data-reveal="mask">Thoughtful at every step.</h2><p data-reveal="aside">Six connected stages. Each one gives the next a stronger place to begin.</p></header>
            <ProcessJourney stages={settings.processStages} />
          </div>
        </section>
        <section className="process-principle section-pad tone-buttermilk" aria-labelledby="process-principle-title">
          <div className="container process-principle__inner"><p className="section-index" data-reveal="type">02 / In practice</p><h2 id="process-principle-title" className="editorial" data-reveal="mask">A process should make room for the work.</h2><p data-reveal="aside">The sequence gives us direction. The conversation keeps it responsive to the people, purpose and details in front of us.</p></div>
        </section>
        <section className="page-closing section-pad tone-burgundy" aria-labelledby="process-closing-title">
          <div className="container page-closing__inner"><p className="eyebrow">Have a good beginning in mind?</p><h2 id="process-closing-title" className="editorial">Let&apos;s find the right first step.</h2><div className="page-closing__actions"><Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link><Link href="/services" className="text-link">Explore our services <span aria-hidden="true">↗</span></Link></div></div>
        </section>
      </main>
    </HomeMotion>
  );
}
