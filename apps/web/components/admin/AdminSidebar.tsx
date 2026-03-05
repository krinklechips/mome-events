import Link from 'next/link';

export function AdminSidebar() {
  return (
    <aside className="card stack" style={{ minWidth: 220, height: 'fit-content' }}>
      <h3 style={{ margin: 0 }}>Sidebar</h3>
      <Link href="/admin/events">Events</Link>
      <Link href="/admin/settings">Settings</Link>
      <Link href="/admin/login">Logout</Link>
    </aside>
  );
}
