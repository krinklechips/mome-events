import type { PublicPhoto } from '../../lib/api/public';

export function LiveStreamBar({ photos, newCount, onJumpLatest }: { photos: PublicPhoto[]; newCount: number; onJumpLatest: () => void }) {
  return (
    <section className="card live-stream-bar">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <strong>Live stream</strong>
          <span className="stat-pill">{newCount} new</span>
        </div>
        <button className="button secondary" onClick={onJumpLatest} type="button">
          Jump to latest
        </button>
      </div>
      <div className="row live-stream-thumbs">
        {photos.slice(0, 8).map((photo) => (
          <img alt="New upload preview" key={photo.id} src={photo.thumbUrl || photo.originalUrl} />
        ))}
      </div>
    </section>
  );
}
