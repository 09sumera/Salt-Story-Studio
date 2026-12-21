import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqSection } from '@/components/FaqSection';
import { SavedRecipeNotice } from '@/components/SavedRecipeNotice';
import { loadPublishedFaqs, loadSiteSettings } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Connect with Salt Story Studio, an independent creative and digital marketing studio based in Bengaluru, India.',
  openGraph: { title: 'Contact Us | Salt Story Studio', description: "Let's cook something worth remembering.", type: 'website' },
};

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([loadSiteSettings(), loadPublishedFaqs()]);

  return (
    <main id="main" className="contact-page">
      <section className="page-hero tone-buttermilk">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Contact · {settings.location}</p>
            <h1 className="editorial page-hero__title">Let&apos;s cook<br /><em>something.</em></h1>
            <p className="page-hero__lead">An independent creative and digital marketing studio based in {settings.location}. Direct contact channels will be published here once approved by the client.</p>
            <p className="contact-note">Note: Client enquiry forms and career applications are currently on hold pending approved contact routing and legal review.</p>
          </div>
          <div className="contact-aside">
            <div className="contact-card">
              <p className="eyebrow">Studio</p>
              <h2 className="editorial">{settings.name}</h2>
              <p>{settings.tagline}</p>
              <p className="contact-location">{settings.location}</p>
              <ul className="contact-socials">
                {settings.socials.map((social) => (
                  <li key={social.label}>
                    {social.href ? (
                      <a href={social.href} rel="noopener noreferrer" target="_blank">{social.label} ↗</a>
                    ) : (
                      <span>{social.label} <i>Pending link</i></span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <SavedRecipeNotice />
          </div>
        </div>
      </section>

      <FaqSection faqs={faqs} />

      <section className="page-closing section-pad tone-burgundy">
        <div className="container page-closing__inner">
          <p className="eyebrow">In the meantime</p>
          <h2 className="editorial">Explore the craft.</h2>
          <div className="page-closing__actions">
            <Link href="/services" className="button button--light">View Services ↗</Link>
            <Link href="/work" className="text-link">Browse Our Work ↗</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
