'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error || 'Sign-in failed.');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Unable to reach authentication service.');
      setLoading(false);
    }
  }

  return (
    <form className="admin-login__form" onSubmit={handleSubmit} aria-label="Admin sign in">
      {!configured && (
        <div className="admin-alert" role="alert">
          <strong>Authentication locked:</strong> <code>AUTH_SECRET</code> (32+ characters) is not configured in server environment variables. The dashboard remains inaccessible until configured.
        </div>
      )}
      <label className="admin-field">
        <span>Email address</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          disabled={!configured || loading}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="admin-field">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={!configured || loading}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button type="submit" className="button button--solid" disabled={!configured || loading}>
        {loading ? 'Signing in…' : 'Sign in to Studio CMS'}
      </button>
    </form>
  );
}
