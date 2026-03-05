import type { PublicPhoto } from '../../lib/api/public';

export function GalleryGrid({ photos }: { photos: PublicPhoto[] }) {
  if (!photos.length) {
    return <div className="card muted">No photos yet.</div>;
  }

  return (
    <section className="grid">
      {photos.map((photo) => (
        <article className="card" key={photo.id}>
          <img alt="Event photo" src={photo.thumbUrl || photo.originalUrl} style={{ width: '100%', borderRadius: 8 }} />
          <p className="muted" style={{ marginBottom: 0 }}>
            {new Date(photo.createdAt).toLocaleString()}
          </p>
        </article>
      ))}
    </section>
  );
}
