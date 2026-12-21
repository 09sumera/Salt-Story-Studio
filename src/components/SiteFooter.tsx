import Link from 'next/link';
import { PaletteToggle } from '@/components/PaletteToggle';
import { siteConfig } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" className="footer-wordmark" aria-label="Salt Story Studio home">
              <span>SALT</span>
              <span>STORY STUDIO</span>
            </Link>
            <p className="footer-tagline">A little salt.<br />A better story.</p>
            <p className="footer-description">
              An independent creative and digital marketing studio based in Bengaluru, Karnataka, India.
            </p>
          </div>
          <div className="footer-links-wrap">
            <p className="eyebrow">Pages</p>
            <nav className="footer-links" aria-label="Footer navigation">
              {siteConfig.footerNavigation.map((link) => (
                <Link key={link.href} href={link.href}>{link.label}</Link>
              ))}
            </nav>
          </div>
          <div className="footer-social-wrap">
            <p className="eyebrow">Follow</p>
            <ul className="footer-socials">
              {siteConfig.socials.map((social) => (
                <li key={social.label}>
                  {social.href ? (
                    <a href={social.href}>{social.label} <span aria-hidden="true">&#8599;</span></a>
                  ) : (
                    <span>{social.label}<i>Coming soon</i></span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Salt Story Studio. All rights reserved.</span>
          <PaletteToggle />
          <span>Made with creativity and a pinch of salt.</span>
        </div>
      </div>
    </footer>
  );
}
