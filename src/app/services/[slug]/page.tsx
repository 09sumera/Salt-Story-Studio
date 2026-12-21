import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToBrandRecipe } from '@/components/AddToBrandRecipe';
import { HomeMotion } from '@/components/HomeMotion';
import { ServiceArtwork } from '@/components/ServiceArtwork';
import { loadPublishedIndustries, loadPublishedServices, loadServiceBySlug, loadSiteSettings } from '@/lib/content';

type ServiceRouteProps = { params: Promise<{ slug: string }> };
const serviceTone = { buttermilk: 'tone-buttermilk', 'pastel-blue': 'tone-blue', burgundy: 'tone-burgundy' } as const;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ServiceRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await loadServiceBySlug(slug);
  if (!service) return { title: 'Service not found' };
  return {
    title: `${service.title} | Services`,
    description: service.seo.description,
    openGraph: { title: `${service.title} | Salt Story Studio`, description: service.seo.description, type: 'website' },
  };
}

export default async function ServiceDetailPage({ params }: ServiceRouteProps) {
  const { slug } = await params;
  const [service, serviceRegistry, industries, settings] = await Promise.all([
    loadServiceBySlug(slug),
    loadPublishedServices(),
    loadPublishedIndustries(),
    loadSiteSettings(),
  ]);
  if (!service) notFound();
  const processStages = settings.processStages;
  const relatedIndustries = industries.filter((industry) => service.relatedIndustryIds.includes(industry.id));
  const relatedServices = service.relatedServiceIds
    .map((id) => serviceRegistry.find((item) => item.id === id))
    .filter((item) => item !== undefined);

  return (
    <HomeMotion>
      <main id="main" className={`service-detail service-detail--${service.visual}`}>
        <section className={`service-detail__hero ${serviceTone[service.theme]}`} aria-labelledby="service-title">
          <div className="container service-detail__hero-grid">
            <div className="service-detail__hero-copy">
              <p className="eyebrow" data-reveal="type">{String(service.displayOrder + 1).padStart(2, '0')} / Salt Story Studio services</p>
              <h1 id="service-title" className="editorial" data-reveal="mask">{service.title}<span>.</span></h1>
              <p className="service-detail__lead" data-reveal="aside">{service.description}</p>
              <div className="service-detail__actions">
                <Link className="button button--solid button--sweep" href="/contact">Let&apos;s talk <span aria-hidden="true">↗</span></Link>
                <AddToBrandRecipe serviceId={service.id} serviceTitle={service.title}/>
              </div>
            </div>
            <ServiceArtwork service={service} priority />
          </div>
        </section>

        <section className="service-overview section-pad tone-blue" aria-labelledby="service-overview-title">
          <div className="container service-overview__grid">
            <p className="section-index" data-reveal="type">A clearer point of view / 0{service.displayOrder + 1}</p>
            <div><h2 id="service-overview-title" className="editorial" data-reveal="mask">{service.heading}</h2>
              <p className="service-overview__description" data-reveal="aside">{service.fullDescription}</p>
              <p className="service-overview__need"><span className="eyebrow">A useful place to begin</span>{service.businessNeed}</p>
            </div>
          </div>
        </section>

        <section className="service-deliverables section-pad tone-buttermilk" aria-labelledby="service-deliverables-title">
          <div className="container">
            <div className="service-deliverables__heading"><p className="section-index" data-reveal="type">The work / {String(service.deliverables.length).padStart(2, '0')} deliverables</p><h2 id="service-deliverables-title" className="editorial" data-reveal="mask">What can be in the mix.</h2></div>
            <ol className="service-deliverables__list" data-stagger>{service.deliverables.map((deliverable, index) => <li data-stagger-item key={deliverable}><span>{String(index + 1).padStart(2, '0')}</span><h3>{deliverable}</h3></li>)}</ol>
            <p className="service-deliverables__note">Full scope is shaped around your brand objectives, audience and priorities.</p>
          </div>
        </section>

        <section className="service-approach section-pad tone-burgundy" aria-labelledby="service-approach-title">
          <div className="container service-approach__grid"><div><p className="eyebrow">A shared way of working</p><h2 id="service-approach-title" className="editorial">Good work moves through good questions.</h2></div>
            <div><p>We listen first, find a direction together, make the work, refine it collaboratively, bring it into the world and keep learning from what comes next.</p><Link className="text-link" href="/process">Explore our process <span aria-hidden="true">↗</span></Link></div>
          </div>
          <div className="container service-approach__stages" aria-label="Six stages of our process">{processStages.map((stage) => <div key={stage.id}><span>{stage.number}</span><h3>{stage.name}</h3></div>)}</div>
        </section>

        <section className="service-related section-pad tone-blue" aria-label="Related industries and services">
          <div className="container service-related__grid">
            <div><p className="section-index">01 / Relevant contexts</p><h2 className="editorial">Different industries.<br/><em>Different flavours.</em></h2><ul>{relatedIndustries.map((industry) => <li key={industry.id}><Link href={`/industries#${industry.id}`}>{industry.name}<span aria-hidden="true">↗</span></Link></li>)}</ul><Link className="text-link" href="/industries">Explore industries <span aria-hidden="true">↗</span></Link></div>
            <div><p className="section-index">02 / Good together</p><h2 className="editorial">A little more in the mix.</h2><ul>{relatedServices.map((related) => <li key={related.id}><Link href={`/services/${related.slug}`}>{related.title}<span aria-hidden="true">↗</span></Link></li>)}</ul><Link className="text-link" href="/services">All services <span aria-hidden="true">↗</span></Link></div>
          </div>
        </section>

        <section className="service-detail__closing section-pad tone-buttermilk" aria-labelledby="service-closing-title"><div className="container"><p className="eyebrow">A good story starts somewhere</p><h2 id="service-closing-title" className="editorial">Let&apos;s find your<br/><em>starting point.</em></h2><div className="service-detail__closing-actions"><Link className="button button--solid button--sweep" href="/contact">Talk with us <span aria-hidden="true">↗</span></Link><AddToBrandRecipe serviceId={service.id} serviceTitle={service.title}/></div></div></section>
      </main>
    </HomeMotion>
  );
}
