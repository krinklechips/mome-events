'use client';

import Link from 'next/link';

export function AdminTopHeroBar() {
  return (
    <header className="admin-topbar admin-topbar-rect admin-topbar-full">
      <div className="admin-topbar-inner">
        <label className="admin-topbar-search">
          <span aria-hidden="true" className="admin-search-icon">
            ⌕
          </span>
          <span className="sr-only">Global search</span>
          <input placeholder="Search events, themes, or dates" type="search" />
        </label>
        <div className="admin-topbar-actions">
          <Link className="admin-create-button" href="/admin/events/create">
            <span aria-hidden="true">＋</span>
            Create Event
          </Link>
          <button aria-label="Admin account" className="admin-user-icon-pill" type="button">
            <span aria-hidden="true">◌</span>
          </button>
        </div>
      </div>
    </header>
  );
}
