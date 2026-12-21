import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Draft terms and conditions framework for Salt Story Studio pending client and legal approval.',
};

export default function TermsConditionsPage() {
  return (
    <main id="main" className="legal-page">
      <section className="page-hero tone-buttermilk">
        <div className="container">
          <p className="eyebrow">Legal · Pending client and legal approval</p>
          <h1 className="editorial page-hero__title">Terms &amp;<br /><em>Conditions.</em></h1>
          <p className="page-hero__lead">Draft terms governing use of the Salt Story Studio website. Final wording is pending formal client and legal approval.</p>
        </div>
      </section>
      <section className="section-pad tone-blue">
        <div className="container legal-body">
          <article>
            <span>01</span>
            <div>
              <h2 className="editorial">Conceptual &amp; studio studies</h2>
              <p>Projects labeled as conceptual exercises, personal studies, or development placeholders represent internal studio explorations and do not imply commercial client engagements or guaranteed business outcomes.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h2 className="editorial">Intellectual property</h2>
              <p>All editorial copy, visual compositions, typography layouts, and interactive components displayed on this site remain the property of Salt Story Studio unless otherwise credited once approved client assets are published.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h2 className="editorial">Service descriptions</h2>
              <p>Service deliverables describe capabilities available to be scoped per engagement. Specific timelines, pricing, and deliverables are defined solely in signed project agreements.</p>
            </div>
          </article>
          <p className="legal-disclaimer"><strong>Draft status:</strong> Pending client and legal approval. Governing jurisdiction and formal contact address will be confirmed prior to launch.</p>
          <Link href="/" className="text-link">Return home ↗</Link>
        </div>
      </section>
    </main>
  );
}
