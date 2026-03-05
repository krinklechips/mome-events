import type { PublicPhoto } from '../../lib/api/public';

export function PhotoCard({
  photo,
  isNew,
  onOpen
}: {
  photo: PublicPhoto;
  isNew: boolean;
  onOpen: () => void;
}) {
  return (
    <article className="card stack" style={{ cursor: 'pointer' }} onClick={onOpen}>
      <img alt="Event photo" src={photo.thumbUrl || photo.originalUrl} style={{ width: '100%', borderRadius: 8 }} />
      <p className="muted" style={{ margin: 0 }}>
        {new Date(photo.createdAt).toLocaleString()}
      </p>
      <p className="muted" style={{ margin: 0 }}>
        Device: {photo.uploaderDeviceId || 'anonymous'}
      </p>
      {isNew ? <span className="card" style={{ padding: '4px 8px', width: 'fit-content' }}>New</span> : null}
    </article>
  );
}
