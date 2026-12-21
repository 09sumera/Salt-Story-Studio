import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { EditorialArtwork } from '@/components/EditorialArtwork';
import { loadPublishedIndustries, loadPublishedServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Industries',
  description: 'Explore the different industry contexts Salt Story Studio considers when shaping creative and digital work.',
  openGraph: { title: 'Industries | Salt Story Studio', description: 'Different industries have different rhythms. Explore creative contexts for the work.', type: 'website' },
};

export default async function IndustriesPage() {
  const [industries, kitchenServices] = await Promise.all([
    loadPublishedIndustries(),
    loadPublishedServices(),
  ]);
  return (
    <HomeMotion>
      <main id="main" className="industries-page">
        <section className="industries-hero tone-buttermilk">
          <div className="container industries-hero__grid">
            <div><p className="eyebrow" data-reveal="type">Ideas shaped around the people they reach</p><h1 className="editorial" data-reveal="mask">Different industries.<br/><em>Different flavours.</em></h1><p data-reveal="aside">Every business has its own audience, ambitions and context. We start there, then bring the right creative disciplines together.</p></div>
            <EditorialArtwork variant={7} label="Many directions, one clear point of view" />
            <span className="industries-hero__note" aria-hidden="true">NO TWO STORIES / THE SAME</span>
          </div>
        </section>
        <section className="industries-intro section-pad tone-blue" aria-labelledby="industries-intro-title">
          <div className="container industries-intro__grid"><p className="section-index" data-reveal="type">01 / Different contexts</p><div><h2 id="industries-intro-title" className="editorial" data-reveal="mask">The context changes. The care stays.</h2><p data-reveal="aside">These are the kinds of businesses and brand environments our creative services can support. The considerations below are starting points, not assumptions about any one business.</p></div></div>
        </section>
        <div className="industry-directory" aria-label="Industry categories">
          {industries.map((industry, index) => {
            const services = industry.serviceSlugs.map((slug) => kitchenServices.find((service) => service.slug === slug)).filter((service) => service !== undefined);
            const tone = index % 2 === 0 ? 'tone-buttermilk' : 'tone-blue';
            return (
              <section key={industry.id} id={industry.id} className={`industry-feature ${tone}${index % 2 ? ' industry-feature--reverse' : ''}`} aria-labelledby={`industry-${industry.id}`}>
                <div className="container industry-feature__grid">
                  <div className="industry-feature__copy">
                    <p className="section-index" data-reveal="type">{String(index + 2).padStart(2, '0')} / Industry study</p>
                    <h2 id={`industry-${industry.id}`} className="editorial" data-reveal="mask">{industry.name}<span>.</span></h2>
                    <p className="industry-feature__intro" data-reveal="aside">{industry.introduction}</p>
                    <div className="industry-feature__consideration"><span>Things to consider</span><p>{industry.considerations}</p></div>
                    <div className="industry-services"><p className="eyebrow">Potentially useful disciplines</p><ul>{services.map((service) => <li key={service.slug}><Link href={`/services/${service.slug}`}>{service.title}<span aria-hidden="true">↗</span></Link></li>)}</ul></div>
                  </div>
                  <EditorialArtwork variant={index + 1} label={`${industry.name} / conceptual direction`} />
                </div>
              </section>
            );
          })}
        </div>
        <section className="page-closing section-pad tone-burgundy" aria-labelledby="industries-closing-title">
          <div className="container page-closing__inner"><p className="eyebrow">Your context is the place to start</p><h2 id="industries-closing-title" className="editorial">Let&apos;s find your story&apos;s shape.</h2><Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
    </HomeMotion>
  );
}
