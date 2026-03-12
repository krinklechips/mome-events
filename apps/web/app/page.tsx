import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container stack">
      <h1>mome MVP</h1>
      <p className="muted">Choose a view.</p>
      <div className="row">
        <Link className="button" href="/admin/events">
          Admin Dashboard
        </Link>
        <Link className="button secondary" href="/e/preview-wedding">
          Customer Preview
        </Link>
      </div>
    </main>
  );
}
