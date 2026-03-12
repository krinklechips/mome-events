'use client';

import { useEffect, useState } from 'react';

import type { PublicPhoto } from '../../lib/api/public';

export function SpotlightMode({ open, photos, onClose }: { open: boolean; photos: PublicPhoto[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!open || !autoPlay || photos.length < 2) return;

    const interval = window.setInterval(() => {
      setIndex((previous) => (previous + 1) % photos.length);
    }, 3500);

    return () => window.clearInterval(interval);
  }, [open, autoPlay, photos.length]);

  useEffect(() => {
    if (!open) return;
    setIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setIndex((previous) => Math.min(photos.length - 1, previous + 1));
      if (event.key === 'ArrowLeft') setIndex((previous) => Math.max(0, previous - 1));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open, photos.length]);

  if (!open || photos.length === 0) return null;
  const current = photos[index];
  if (!current) return null;

  return (
    <div className="spotlight-overlay">
      <div className="spotlight-toolbar">
        <span className="live-indicator">Live</span>
        <div className="row">
          <button className="button secondary" onClick={() => setAutoPlay((previous) => !previous)} type="button">
            {autoPlay ? 'Pause' : 'Play'}
          </button>
          <button className="button secondary" onClick={() => setIndex((previous) => Math.max(0, previous - 1))} type="button">
            Prev
          </button>
          <button className="button secondary" onClick={() => setIndex((previous) => Math.min(photos.length - 1, previous + 1))} type="button">
            Next
          </button>
          <button className="button" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>
      <img alt="Spotlight photo" className="spotlight-image" src={current.originalUrl || current.thumbUrl} />
    </div>
  );
}
