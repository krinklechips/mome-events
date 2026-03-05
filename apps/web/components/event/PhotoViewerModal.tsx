'use client';

import type { PublicPhoto } from '../../lib/api/public';

export function PhotoViewerModal({
  photos,
  selectedIndex,
  onSelect,
  onClose
}: {
  photos: PublicPhoto[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  if (selectedIndex < 0 || selectedIndex >= photos.length) {
    return null;
  }

  const current = photos[selectedIndex];
  if (!current) {
    return null;
  }

  return (
    <div className="card stack" style={{ position: 'fixed', inset: '5% 8%', zIndex: 1000, overflow: 'auto' }}>
      <img alt="Selected event photo" src={current.originalUrl || current.thumbUrl} style={{ width: '100%', borderRadius: 8 }} />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <button className="button secondary" disabled={selectedIndex <= 0} onClick={() => onSelect(selectedIndex - 1)} type="button">
            Previous
          </button>
          <button
            className="button secondary"
            disabled={selectedIndex >= photos.length - 1}
            onClick={() => onSelect(selectedIndex + 1)}
            type="button"
          >
            Next
          </button>
        </div>
        <div className="row">
          <a className="button" download href={current.originalUrl}>
            Download
          </a>
          <button className="button secondary" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
