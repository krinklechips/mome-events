export function EventHeader({
  title,
  eventDate,
  hashtag,
  uploadEnabled
}: {
  title: string;
  eventDate: string;
  hashtag: string | undefined;
  uploadEnabled: boolean;
}) {
  return (
    <header className="card stack">
      <h1>{title}</h1>
      <p className="muted">{new Date(eventDate).toDateString()}</p>
      {hashtag ? <p>{hashtag}</p> : null}
      {!uploadEnabled ? <p className="muted">Event is expired. Uploads are disabled.</p> : null}
    </header>
  );
}
