import type { Metadata, Viewport } from 'next';
import './globals.css';
import './noir-theme.css';
import { Navigation } from '@/components/Navigation';
import { IntroLoader } from '@/components/IntroLoader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: { default: 'Salt Story Studio — A little salt. A better story.', template: '%s — Salt Story Studio' },
  description: 'We blend strategy, creativity, design and storytelling to build brands worth remembering.',
  openGraph: { title: 'Salt Story Studio', description: 'A little salt. A better story.', type: 'website' },
};

export const viewport: Viewport = {
  themeColor: '#080808',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-palette="demo">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="noir-body">
        <a className="skip-link" href="#main">Skip to content</a>
        <IntroLoader />
        <Navigation />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
