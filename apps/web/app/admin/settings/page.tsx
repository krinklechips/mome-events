import Link from 'next/link';

export default function AdminSettingsPage() {
  return (
    <section className="stack">
      <div className="card admin-page-hero">
        <div>
          <h1>Settings</h1>
          <p className="muted">Global admin preferences and controls.</p>
        </div>
      </div>
      <div className="card stack">
        <h3 style={{ margin: 0 }}>Theme Preferences</h3>
        <p className="muted" style={{ margin: 0 }}>
          Choose your default studio theme for all admin pages.
        </p>
        <Link className="button" href="/admin/themes">
          Open Themes
        </Link>
      </div>
    </section>
  );
}
