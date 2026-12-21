import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { getAdminSession, isAuthConfigured, isPublicDemoReadOnly } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Sign In',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (isPublicDemoReadOnly()) {
    return (
      <main id="main" className="admin-login">
        <div className="admin-login__card">
          <p className="eyebrow">Public Demo Isolation</p>
          <h1 className="editorial">Admin locked.</h1>
          <p className="admin-login__lead">Admin sign-in is disabled while running behind a temporary public demo tunnel.</p>
          <Link href="/" className="admin-login__back">← Return to website</Link>
        </div>
      </main>
    );
  }
  const configured = isAuthConfigured();
  if (configured) {
    const session = await getAdminSession();
    if (session) redirect('/admin');
  }

  return (
    <main id="main" className="admin-login">
      <div className="admin-login__card">
        <p className="eyebrow">Salt Story Studio · Protected CMS</p>
        <h1 className="editorial">Admin sign in.</h1>
        <p className="admin-login__lead">Restricted studio console for managing services, projects, journal articles, team profiles, industries, FAQs, media, and settings.</p>
        <AdminLoginForm configured={configured} />
        <Link href="/" className="admin-login__back">← Return to website</Link>
      </div>
    </main>
  );
}
