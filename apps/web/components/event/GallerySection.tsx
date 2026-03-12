'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import type { PublicPhoto } from '../../lib/api/public';
import { PhotoGrid } from './PhotoGrid';

export function GallerySection({
  photos,
  lastSeenAt,
  onOpenPhoto,
  onLoadMore,
  onAddPhotos,
  onOpenSpotlight
}: {
  photos: PublicPhoto[];
  lastSeenAt: string | null;
  onOpenPhoto: (index: number) => void;
  onLoadMore: () => Promise<void>;
  onAddPhotos: () => void;
  onOpenSpotlight?: () => void;
}) {
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');
  const [filterNewOnly, setFilterNewOnly] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showSortMenu && !showFilterMenu) return;

    const onDocumentClick = (event: MouseEvent) => {
      if (toolbarRef.current?.contains(event.target as Node)) return;
      setShowSortMenu(false);
      setShowFilterMenu(false);
    };

    document.addEventListener('mousedown', onDocumentClick);
    return () => document.removeEventListener('mousedown', onDocumentClick);
  }, [showSortMenu, showFilterMenu]);

  const visiblePhotos = useMemo(() => {
    const lastSeenTime = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;

    const sorted = [...photos].sort((a, b) => {
      const comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return sortBy === 'newest' ? comparison : -comparison;
    });

    if (!filterNewOnly) {
      return sorted;
    }

    return sorted.filter((photo) => {
      const isNew = photo.isNew ?? new Date(photo.createdAt).getTime() > lastSeenTime;
      return isNew;
    });
  }, [photos, sortBy, filterNewOnly, lastSeenAt]);

  return (
    <section className="stack gallery-shell">
      <div className="card row gallery-toolbar" ref={toolbarRef}>
        <div className="stack" style={{ gap: 0 }}>
          <strong>Gallery</strong>
          <small className="muted">{visiblePhotos.length} photos</small>
        </div>

        <div className="row gallery-toolbar-actions">
          <div className="toolbar-popover-wrap">
            <button className="icon-button" onClick={() => setShowSortMenu((previous) => !previous)} type="button">
              Sort
            </button>
            {showSortMenu ? (
              <div className="toolbar-popover card stack">
                <button className={`chip-button ${sortBy === 'newest' ? 'active' : ''}`} onClick={() => setSortBy('newest')} type="button">
                  Newest
                </button>
                <button className={`chip-button ${sortBy === 'oldest' ? 'active' : ''}`} onClick={() => setSortBy('oldest')} type="button">
                  Oldest
                </button>
              </div>
            ) : null}
          </div>
          <div className="toolbar-popover-wrap">
            <button className="icon-button" onClick={() => setShowFilterMenu((previous) => !previous)} type="button">
              Filter
            </button>
            {showFilterMenu ? (
              <div className="toolbar-popover card stack">
                <label className="row" style={{ margin: 0 }}>
                  <input checked={filterNewOnly} onChange={(event) => setFilterNewOnly(event.target.checked)} type="checkbox" />
                  Show new only
                </label>
                <div className="row">
                  <button className={`chip-button ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} type="button">
                    Grid
                  </button>
                  <button className={`chip-button ${viewMode === 'masonry' ? 'active' : ''}`} onClick={() => setViewMode('masonry')} type="button">
                    Masonry
                  </button>
                </div>
              </div>
            ) : null}
          </div>
          {visiblePhotos.length > 0 && onOpenSpotlight ? (
            <button className="icon-button" onClick={onOpenSpotlight} type="button">
              Spotlight
            </button>
          ) : null}
        </div>
      </div>

      {visiblePhotos.length === 0 ? (
        <article className="card premium-empty-state stack">
          <div className="premium-empty-illustration" />
          <h3 style={{ margin: 0 }}>No photos yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            Be the first to add one from your phone.
          </p>
          <button className="button" onClick={onAddPhotos} type="button">
            Add Photos
          </button>
        </article>
      ) : (
        <div data-view-mode={viewMode}>
          <PhotoGrid lastSeenAt={lastSeenAt} onOpenPhoto={onOpenPhoto} photos={visiblePhotos} />
        </div>
      )}

      {visiblePhotos.length > 0 ? (
        <button className="gallery-load-more" onClick={onLoadMore} type="button">
          Load more photos
        </button>
      ) : null}
    </section>
  );
}
