import Link from 'next/link';
import { kitchenServices } from '@/data/kitchen-services';

export function ServicesShowcase() {
  return (
    <section className="services-showcase noir-section section-pad" id="services" aria-labelledby="services-showcase-title">
      <div className="container">
        <div className="services-showcase__head">
          <p className="eyebrow section-index" data-reveal="aside">02.5 / Capabilities</p>
          <div className="services-showcase__row">
            <h2 id="services-showcase-title" className="editorial section-heading" data-reveal="mask">
              The ingredients behind a <em>great brand.</em>
            </h2>
            <div className="services-showcase__aside" data-reveal="aside">
              <p>Six specialized disciplines working together under one roof — combining strategy, design, content and performance.</p>
              <Link className="text-link" href="/services">Explore all 76 deliverables <span aria-hidden="true">&#8599;</span></Link>
            </div>
          </div>
        </div>

        <ol className="services-showcase__list" data-stagger>
          {kitchenServices.map((service, index) => (
            <li key={service.slug} data-stagger-item>
              <Link href={`/services/${service.slug}`} className="services-showcase__item">
                <span className="services-showcase__num">0{index + 1}</span>
                <div className="services-showcase__main">
                  <span className="services-showcase__title">{service.title}</span>
                  <h3 className="editorial">{service.heading}</h3>
                </div>
                <p className="services-showcase__desc">{service.description}</p>
                <div className="services-showcase__meta">
                  <span>{service.deliverables.length} deliverables</span>
                  <i aria-hidden="true">&#8599;</i>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
