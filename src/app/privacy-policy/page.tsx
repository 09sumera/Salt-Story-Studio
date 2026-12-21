import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Draft privacy policy framework for Salt Story Studio pending client and legal approval.',
};

export default function PrivacyPolicyPage() {
  return (
    <main id="main" className="legal-page">
      <section className="page-hero tone-buttermilk">
        <div className="container">
          <p className="eyebrow">Legal · Pending client and legal approval</p>
          <h1 className="editorial page-hero__title">Privacy<br /><em>Policy.</em></h1>
          <p className="page-hero__lead">This draft outlines how Salt Story Studio&apos;s current demo website handles data. Final legal terms require formal client and legal counsel review prior to commercial launch.</p>
        </div>
      </section>
      <section className="section-pad tone-blue">
        <div className="container legal-body">
          <article>
            <span>01</span>
            <div>
              <h2 className="editorial">Local browser preferences</h2>
              <p>The interactive Build Your Brand recipe composer stores your selected service IDs solely inside your browser&apos;s <code>localStorage</code> under key <code>salt-story:brand-recipe:v1</code>. No personal information is collected or transmitted to a server by that tool.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h2 className="editorial">Enquiry forms &amp; analytics</h2>
              <p>Client enquiry forms, resume uploads, and third-party tracking scripts are not enabled in this phase of the website. If activated later, this policy will be updated to explain data retention, lawful basis, and contact rights.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h2 className="editorial">Administrator authentication</h2>
              <p>Protected studio administration uses strictly necessary <code>HttpOnly</code> session cookies limited exclusively to authorized studio administrators.</p>
            </div>
          </article>
          <p className="legal-disclaimer"><strong>Draft status:</strong> Pending client and legal approval. Contact details for privacy requests will be added prior to public launch.</p>
          <Link href="/" className="text-link">Return home ↗</Link>
        </div>
      </section>
    </main>
  );
}
