import type { ReactNode } from 'react';

import { AdminSidebar } from '../../components/admin/AdminSidebar';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <main className="container stack">
      <div className="card row" style={{ justifyContent: 'space-between' }}>
        <strong>TopBar</strong>
        <span className="muted">Admin Interface</span>
      </div>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <AdminSidebar />
        <section style={{ flex: 1 }}>{children}</section>
      </div>
    </main>
  );
}
