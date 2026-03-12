export function EventHeader({
  title,
  eventDate,
  hashtag,
  uploadEnabled,
  photoCount,
  onAddPhotosClick,
  onViewGalleryClick,
  heroStyle
}: {
  title: string;
  eventDate: string;
  hashtag: string | undefined;
  uploadEnabled: boolean;
  photoCount: number;
  onAddPhotosClick: () => void;
  onViewGalleryClick: () => void;
  heroStyle: 'clean' | 'paper-grain' | 'neon-glow' | 'soft-gradient' | 'pastel-pattern';
}) {
  const formattedDate = new Date(eventDate).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="card stack theme-hero event-hero" data-hero-style={heroStyle}>
      <div className="stack" style={{ gap: 8 }}>
        <h1>{title}</h1>
        <p className="muted">{formattedDate}</p>
        {hashtag ? <p className="event-hero-tagline">{hashtag}</p> : null}
      </div>
      <div className="row event-hero-actions">
        <button className="button" disabled={!uploadEnabled} onClick={onAddPhotosClick} type="button">
          Add Photos
        </button>
        <button className="button secondary" onClick={onViewGalleryClick} type="button">
          View Gallery
        </button>
      </div>
      <small className="muted">{photoCount} photos shared</small>
      {!uploadEnabled ? <p className="muted">Event is expired. Uploads are disabled.</p> : null}
    </header>
  );
}
