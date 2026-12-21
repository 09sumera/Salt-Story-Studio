import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeMotion } from '@/components/HomeMotion';
import { ServiceArtwork } from '@/components/ServiceArtwork';
import { loadPublishedServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Explore the strategy, branding, social, content, design, digital and performance services at Salt Story Studio.',
  openGraph: { title: 'Services | Salt Story Studio', description: 'The creative and digital ingredients behind a more considered brand story.', type: 'website' },
};

export default async function ServicesPage() {
  const serviceRegistry = await loadPublishedServices();
  return (
    <HomeMotion>
      <main id="main" className="services-page">
        <section className="services-hero tone-buttermilk">
          <div className="container services-hero__grid">
            <div className="services-hero__copy">
              <p className="eyebrow" data-reveal="type">What we bring together / 06 disciplines</p>
              <h1 className="editorial" data-reveal="mask">The ingredients<br/>behind a <em>great brand.</em></h1>
              <p data-reveal="aside">We blend strategy, creativity, design and storytelling to build brands worth remembering.</p>
              <Link className="text-link" href="#service-directory">Explore the services <span aria-hidden="true">↘</span></Link>
            </div>
            <div className="services-hero__art" role="img" aria-label="Abstract composition of six creative disciplines">
              <svg viewBox="0 0 560 480" fill="none" aria-hidden="true">
                <path className="services-hero__ribbon" d="M40 330C118 70 188 414 274 188S416 405 520 68"/>
                <path className="services-hero__thread" d="M42 237C147 360 188 55 283 208S406 332 518 195"/>
                <circle cx="282" cy="211" r="76"/><circle cx="282" cy="211" r="5"/>
                <text x="35" y="455">STRATEGY / STORY / DESIGN / DIGITAL</text>
              </svg>
              <span>01—06</span>
            </div>
          </div>
        </section>

        <section className="services-introduction section-pad tone-blue" aria-labelledby="services-intro-title">
          <div className="container services-introduction__grid">
            <p className="section-index" data-reveal="type">01 / A useful mix</p>
            <div><h2 id="services-intro-title" className="editorial" data-reveal="mask">Start with what your brand needs.</h2><p data-reveal="aside">Some stories need a sharper point of view. Others need a new way to show up. Explore each discipline and see how the work can fit together.</p></div>
          </div>
        </section>

        <div className="service-directory" id="service-directory" aria-label="Salt Story Studio services">
          {serviceRegistry.map((service, index) => (
            <section key={service.id} className={`service-index service-index--${service.visual}${index % 2 ? ' service-index--reverse' : ''} ${index % 2 ? 'tone-blue' : 'tone-buttermilk'}`} aria-labelledby={`service-${service.slug}`}>
              <div className="container service-index__grid">
                <div className="service-index__copy">
                  <p className="section-index" data-reveal="type">{String(index + 1).padStart(2, '0')} / The service</p>
                  <h2 id={`service-${service.slug}`} className="editorial" data-reveal="mask">{service.title}<span>.</span></h2>
                  <p className="service-index__description" data-reveal="aside">{service.description}</p>
                  <div className="service-index__deliverables">
                    <p className="eyebrow">A few things in the mix · {service.deliverables.length} deliverables</p>
                    <ul>{service.deliverables.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                  <Link className="button button--arrow service-index__link" href={`/services/${service.slug}`}>Explore {service.title} <span aria-hidden="true">↗</span></Link>
                </div>
                <ServiceArtwork service={service}/>
              </div>
            </section>
          ))}
        </div>

        <section className="services-closing section-pad tone-burgundy" aria-labelledby="services-closing-title">
          <div className="container services-closing__inner"><p className="eyebrow">Choose your starting point</p><h2 id="services-closing-title" className="editorial">Your brand has its own recipe.</h2><div className="services-closing__actions"><Link href="/contact" className="button button--light button--sweep">Let&apos;s talk <span aria-hidden="true">↗</span></Link><Link href="/#build-your-brand" className="text-link">Build your brand recipe <span aria-hidden="true">↗</span></Link></div></div>
        </section>
      </main>
    </HomeMotion>
  );
}
