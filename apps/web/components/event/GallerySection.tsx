'use client';

import { useMemo, useState } from 'react';

import type { PublicPhoto } from '../../lib/api/public';
import { PhotoGrid } from './PhotoGrid';

export function GallerySection({
  photos,
  lastSeenAt,
  onOpenPhoto,
  onLoadMore
}: {
  photos: PublicPhoto[];
  lastSeenAt: string | null;
  onOpenPhoto: (index: number) => void;
  onLoadMore: () => Promise<void>;
}) {
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');
  const [filterNewOnly, setFilterNewOnly] = useState(false);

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
    <section className="stack">
      <div className="card row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <label>
            SortSelector
            <select className="select" onChange={(event) => setSortBy(event.target.value as 'newest' | 'oldest')} value={sortBy}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </label>
          <label>
            ViewModeToggle
            <select className="select" onChange={(event) => setViewMode(event.target.value as 'grid' | 'masonry')} value={viewMode}>
              <option value="grid">grid</option>
              <option value="masonry">masonry</option>
            </select>
          </label>
        </div>
        <label className="row" style={{ margin: 0 }}>
          <input checked={filterNewOnly} onChange={(event) => setFilterNewOnly(event.target.checked)} type="checkbox" />
          FilterNewToggle
        </label>
      </div>

      <div data-view-mode={viewMode}>
        <PhotoGrid lastSeenAt={lastSeenAt} onOpenPhoto={onOpenPhoto} photos={visiblePhotos} />
      </div>

      <button className="button secondary" onClick={onLoadMore} type="button">
        LoadMoreTrigger
      </button>
    </section>
  );
}
