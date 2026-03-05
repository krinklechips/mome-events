export function EventHeader({
  title,
  eventDate,
  hashtag,
  uploadEnabled,
  photoCount,
  onUploadClick
}: {
  title: string;
  eventDate: string;
  hashtag: string | undefined;
  uploadEnabled: boolean;
  photoCount: number;
  onUploadClick: () => void;
}) {
  return (
    <header className="card stack">
      <h1>{title}</h1>
      <p className="muted">{new Date(eventDate).toDateString()}</p>
      {hashtag ? <p>{hashtag}</p> : null}
      <div className="row">
        <button className="button" disabled={!uploadEnabled} onClick={onUploadClick} type="button">
          Upload Photos
        </button>
        <span className="muted">Photos: {photoCount}</span>
      </div>
      {!uploadEnabled ? <p className="muted">Event is expired. Uploads are disabled.</p> : null}
    </header>
  );
}
