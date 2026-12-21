import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminDashboard } from '@/components/AdminDashboard';
import Link from 'next/link';
import { getAdminSession, isAuthConfigured, isPublicDemoReadOnly } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (isPublicDemoReadOnly()) {
    return (
      <main id="main" className="admin-login">
        <div className="admin-login__card">
          <p className="eyebrow">Public Demo Isolation</p>
          <h1 className="editorial">Admin disabled.</h1>
          <p className="admin-login__lead">Administrative routes are intentionally locked in public demo read-only mode.</p>
          <Link href="/" className="admin-login__back">← Return to website</Link>
        </div>
      </main>
    );
  }
  if (!isAuthConfigured()) redirect('/admin/login');
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return (
    <main id="main" className="admin-page">
      <AdminDashboard admin={{ name: session.name, email: session.email, role: session.role }} />
    </main>
  );
}
