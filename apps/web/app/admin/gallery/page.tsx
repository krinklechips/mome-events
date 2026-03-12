'use client';

import { useEffect, useMemo, useState } from 'react';

import { getAdminEvent, listAdminEvents } from '../../../lib/api/admin';
import { fetchPublicPhotos } from '../../../lib/api/public';

type GalleryItem = {
  id: string;
  eventId: string;
  eventTitle: string;
  url: string;
  createdAt: string;
  status: string;
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [focused, setFocused] = useState<GalleryItem | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const events = await listAdminEvents();
        const details = await Promise.all(events.items.slice(0, 8).map((event) => getAdminEvent(event.id)));
        const photoPages = await Promise.all(
          details.map(async (detail) => {
            const page = await fetchPublicPhotos(detail.slug);
            return page.items.map((photo) => ({
              id: photo.id,
              eventId: detail.id,
              eventTitle: detail.title,
              url: photo.thumbUrl || photo.originalUrl,
              createdAt: photo.createdAt,
              status: photo.status
            }));
          })
        );

        setItems(photoPages.flat());
        setError('');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Failed to load gallery');
      }
    }

    load();
  }, []);

  const visibleItems = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => item.eventTitle.toLowerCase().includes(normalized) || item.status.toLowerCase().includes(normalized));
  }, [items, search]);

  function toggleSelection(id: string) {
    setSelected((previous) => (previous.includes(id) ? previous.filter((current) => current !== id) : [...previous, id]));
  }

  function removeSelected() {
    setItems((previous) => previous.filter((item) => !selected.includes(item.id)));
    setSelected([]);
  }

  return (
    <section className="stack">
      <div className="card admin-page-hero">
        <div>
          <h1>Gallery</h1>
          <p className="muted">Review uploads, select in bulk, and open photo details.</p>
        </div>
      </div>

      <div className="card admin-filter-panel">
        <label className="filter-field stack" style={{ gap: 6 }}>
          <span className="filter-label">Search</span>
          <input
            className="input"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by event or status"
            type="search"
            value={search}
          />
        </label>
      </div>

      {selected.length ? (
        <div className="card row" style={{ justifyContent: 'space-between' }}>
          <p style={{ margin: 0 }}>{selected.length} selected</p>
          <div className="row">
            <button
              className="button secondary"
              onClick={() => {
                items.filter((item) => selected.includes(item.id)).forEach((item) => window.open(item.url, '_blank'));
              }}
              type="button"
            >
              Download selected
            </button>
            <button className="button secondary" onClick={removeSelected} type="button">
              Delete selected
            </button>
          </div>
        </div>
      ) : null}

      <div className="gallery-admin-grid">
        {visibleItems.map((item) => (
          <article className={`gallery-admin-tile card ${selected.includes(item.id) ? 'selected' : ''}`} key={item.id}>
            <button className="tile-select-button" onClick={() => toggleSelection(item.id)} type="button">
              {selected.includes(item.id) ? 'Selected' : 'Select'}
            </button>
            <button className="tile-focus-button" onClick={() => setFocused(item)} type="button">
              <img alt={item.eventTitle} src={item.url} />
            </button>
            <div className="stack" style={{ gap: 4 }}>
              <strong>{item.eventTitle}</strong>
              <small className="muted">{new Date(item.createdAt).toLocaleString()}</small>
            </div>
          </article>
        ))}
      </div>

      {visibleItems.length === 0 ? <p className="muted">No photos found for the current filters.</p> : null}
      {error ? <p className="muted">{error}</p> : null}

      {focused ? (
        <aside className="photo-detail-drawer card stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>Photo Detail</h3>
            <button className="button secondary" onClick={() => setFocused(null)} type="button">
              Close
            </button>
          </div>
          <img alt={focused.eventTitle} src={focused.url} style={{ width: '100%', borderRadius: 12 }} />
          <p style={{ margin: 0 }}>{focused.eventTitle}</p>
          <p className="muted" style={{ margin: 0 }}>
            Uploaded {new Date(focused.createdAt).toLocaleString()}
          </p>
          <p className="muted" style={{ margin: 0 }}>
            Status: {focused.status}
          </p>
        </aside>
      ) : null}
    </section>
  );
}
