import type { PublicPhoto } from '../../lib/api/public';

export function PhotoCard({
  photo,
  isNew,
  onOpen,
  index
}: {
  photo: PublicPhoto;
  isNew: boolean;
  onOpen: () => void;
  index: number;
}) {
  const createdAt = new Date(photo.createdAt).toLocaleString();

  return (
    <article
      className={`card stack photo-card ${isNew ? 'photo-enter-new' : 'photo-enter'}`}
      onClick={onOpen}
      style={{ cursor: 'pointer', animationDelay: `${Math.min(index * 35, 280)}ms` }}
    >
      <div className="photo-media">
        <img alt="Event photo" src={photo.thumbUrl || photo.originalUrl} style={{ width: '100%', borderRadius: 10 }} />
        {isNew ? <span className="photo-new-pill">New</span> : null}
      </div>
      <p className="muted photo-date">{createdAt}</p>
    </article>
  );
}
