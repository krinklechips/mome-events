'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type AdminNavItem = {
  href: string;
  label: string;
  icon: string;
};

export function AdminSidebar() {
  const pathname = usePathname() ?? '';

  const groups: Array<{ label: string; items: AdminNavItem[] }> = [
    {
      label: 'Platform',
      items: [{ href: '/admin', label: 'Dashboard', icon: '◫' }]
    },
    {
      label: 'Events',
      items: [
        { href: '/admin/events', label: 'Events', icon: '◌' },
        { href: '/admin/gallery', label: 'Gallery', icon: '◈' },
        { href: '/admin/calendar', label: 'Calendar', icon: '◷' }
      ]
    },
    {
      label: 'System',
      items: [
        { href: '/admin/inbox', label: 'Inbox', icon: '◍' },
        { href: '/admin/themes', label: 'Themes', icon: '◎' },
        { href: '/admin/settings', label: 'Settings', icon: '◉' }
      ]
    }
  ];

  function isActive(href: string) {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <strong>mome Admin</strong>
        <p>Studio dashboard</p>
      </div>

      <div className="admin-sidebar-groups">
        {groups.map((group) => (
          <section className="admin-nav-group" key={group.label}>
            <h3>{group.label}</h3>
            <nav className="admin-nav">
              {group.items.map((item) => (
                <Link className={`admin-nav-link ${isActive(item.href) ? 'active' : ''}`} href={item.href} key={item.href}>
                  <span aria-hidden="true" className="admin-nav-icon">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </section>
        ))}
      </div>

      <Link className="admin-sidebar-logout" href="/admin/login">
        <span aria-hidden="true" className="admin-nav-icon">
          ↳
        </span>
        <span>Logout</span>
      </Link>
    </aside>
  );
}
