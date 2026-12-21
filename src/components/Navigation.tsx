'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Our Work' },
  { href: '/contact', label: 'Contact Us' },
];

const dockLinks = [
  { href: '/work', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/process', label: 'Process' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [open]);

  const isCurrent = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="nav-inner container">
          <Link href="/" className="wordmark" aria-label="Salt Story Studio home">
            <span className="wordmark__symbol" aria-hidden="true">S<i /></span>
            <span className="wordmark__text">
              <span>SALT</span>
              <span>STORY STUDIO</span>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>
          <Link className="nav-cta" href="/contact">
            Let&apos;s Cook Something <span aria-hidden="true">&#8599;</span>
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
        <div id="mobile-menu" className={`mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
          <nav aria-label="Mobile navigation">
            {links.map((link, index) => (
              <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined} tabIndex={open ? 0 : -1} onClick={closeMenu}>
                <span>0{index + 1}</span>{link.label}
              </Link>
            ))}
            <Link className="button button--solid" href="/contact" tabIndex={open ? 0 : -1} onClick={closeMenu}>
              Let&apos;s Cook Something &#8599;
            </Link>
          </nav>
          <p>A little salt. A better story. · Bengaluru</p>
        </div>
      </header>

      {!isAdmin && (
        <nav className="studio-dock" aria-label="Quick studio navigation">
          {dockLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isCurrent(link.href) ? 'is-active' : undefined}
              aria-current={isCurrent(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
