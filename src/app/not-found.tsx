import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <div className="container not-found__inner">
        <p className="eyebrow">Page not found · 404</p>
        <h1 className="editorial">This story<br />took a <em>detour.</em></h1>
        <p className="not-found__lead">The page you&apos;re looking for may have moved, remains an unpublished draft, or hasn&apos;t been written yet.</p>
        <div className="page-closing__actions">
          <Link className="button button--solid" href="/">Back to the beginning ↗</Link>
          <Link className="text-link" href="/work">Browse Our Work ↗</Link>
        </div>
      </div>
    </main>
  );
}
