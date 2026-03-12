'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { EventShowcaseCard } from '../../../components/admin/EventShowcaseCard';
import { listAdminEvents, type AdminEvent } from '../../../lib/api/admin';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminEvent['status']>('ALL');
  const [themeFilter, setThemeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'expiring'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  async function load() {
    try {
      const response = await listAdminEvents();
      setEvents(response.items);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to load events');
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const active = events.filter((event) => event.status === 'ACTIVE').length;
    const photoTotal = events.reduce((total, event) => total + (event.photoCount ?? 0), 0);
    const sevenDaysAhead = Date.now() + 7 * 24 * 60 * 60 * 1000;
    const expiringSoon = events.filter((event) => new Date(event.expiresAt).getTime() <= sevenDaysAhead).length;

    return { active, photoTotal, expiringSoon };
  }, [events]);

  const visibleEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = events.filter((event) => {
      const matchesSearch = normalizedSearch ? event.title.toLowerCase().includes(normalizedSearch) : true;
      const matchesStatus = statusFilter === 'ALL' ? true : event.status === statusFilter;
      const matchesTheme = themeFilter === 'ALL' ? true : event.themeKey === themeFilter;
      return matchesSearch && matchesStatus && matchesTheme;
    });

    return filtered.sort((left, right) => {
      if (sortBy === 'oldest') {
        return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
      }
      if (sortBy === 'expiring') {
        return new Date(left.expiresAt).getTime() - new Date(right.expiresAt).getTime();
      }
      return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
    });
  }, [events, search, sortBy, statusFilter, themeFilter]);

  const availableThemes = useMemo(() => {
    return Array.from(new Set(events.map((event) => event.themeKey).filter(Boolean))) as string[];
  }, [events]);

  return (
    <section className="stack admin-events-page">
      <div className="card admin-page-hero">
        <div className="stack" style={{ gap: 10 }}>
          <h1>Events</h1>
          <p className="muted">Event management dashboard</p>
          <div className="row">
            <span className="stat-pill">{stats.active} active events</span>
            <span className="stat-pill">{stats.photoTotal} photos stored</span>
            <span className="stat-pill">{stats.expiringSoon} expiring soon</span>
          </div>
        </div>
        <div className="hero-focus-card">
          <p className="muted" style={{ margin: 0 }}>
            Studio tip
          </p>
          <h3 style={{ margin: '4px 0 0' }}>Use themes to match each event personality.</h3>
        </div>
      </div>

      <div className="card admin-filter-panel">
        <label className="filter-field stack" style={{ gap: 6 }}>
          <span className="filter-label">Search</span>
          <input
            className="input"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events"
            type="search"
            value={search}
          />
        </label>
        <label className="filter-field stack" style={{ gap: 6 }}>
          <span className="filter-label">Status</span>
          <select
            aria-label="Status filter"
            className="select"
            onChange={(event) => setStatusFilter(event.target.value as 'ALL' | AdminEvent['status'])}
            value={statusFilter}
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
        <label className="filter-field stack" style={{ gap: 6 }}>
          <span className="filter-label">Theme</span>
          <select aria-label="Theme filter" className="select" onChange={(event) => setThemeFilter(event.target.value)} value={themeFilter}>
            <option value="ALL">All themes</option>
            {availableThemes.map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field stack" style={{ gap: 6 }}>
          <span className="filter-label">Sort</span>
          <select aria-label="Sort events" className="select" onChange={(event) => setSortBy(event.target.value as typeof sortBy)} value={sortBy}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="expiring">Expiring</option>
          </select>
        </label>
        <div className="row view-toggle-group">
          <button
            className={`button secondary ${viewMode === 'grid' ? 'is-active' : ''}`}
            onClick={() => setViewMode('grid')}
            type="button"
          >
            Grid
          </button>
          <button
            className={`button secondary ${viewMode === 'list' ? 'is-active' : ''}`}
            onClick={() => setViewMode('list')}
            type="button"
          >
            List
          </button>
        </div>
      </div>

      <div className={viewMode === 'grid' ? 'event-showcase-grid' : 'event-showcase-list'}>
        {visibleEvents.map((event) => (
          <EventShowcaseCard event={event} key={event.id} />
        ))}
      </div>

      {visibleEvents.length === 0 ? (
        <div className="studio-empty-grid">
          <article className="card studio-empty-main stack">
            <h3 style={{ margin: 0 }}>No events yet</h3>
            <p className="muted" style={{ margin: 0 }}>
              Create your first event to generate a share link and QR code.
            </p>
            <Link className="button" href="/admin/events/create">
              Start First Event
            </Link>
          </article>

          <article className="card studio-preview-card">
            <div className="preview-swatch wedding" />
            <p style={{ margin: 0 }}>Wedding Elegant</p>
          </article>
          <article className="card studio-preview-card">
            <div className="preview-swatch party" />
            <p style={{ margin: 0 }}>Neon Party</p>
          </article>
          <article className="card studio-preview-card">
            <div className="preview-swatch youth" />
            <p style={{ margin: 0 }}>Youth Pop</p>
          </article>
        </div>
      ) : null}

      {error ? <p className="muted">{error}</p> : null}
    </section>
  );
}
