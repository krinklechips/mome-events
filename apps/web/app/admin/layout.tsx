import type { ReactNode } from 'react';

import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { AdminTopHeroBar } from '../../components/admin/AdminTopHeroBar';
import { AdminThemeProvider } from '../../components/theme/AdminThemeProvider';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminThemeProvider>
      <div className="admin-app-shell">
        <AdminSidebar />
        <div className="admin-main-shell">
          <AdminTopHeroBar />
          <main className="stack admin-shell">
            <section className="admin-content">{children}</section>
          </main>
        </div>
      </div>
    </AdminThemeProvider>
  );
}
