'use client';

import { use, useEffect, useMemo, useState } from 'react';

import { EventHeader } from '../../../components/event/EventHeader';
import { GallerySection } from '../../../components/event/GallerySection';
import { NewBadge } from '../../../components/event/NewBadge';
import { PhotoViewerModal } from '../../../components/event/PhotoViewerModal';
import { UploadSection } from '../../../components/event/UploadSection';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';
import { safeStorageGet, safeStorageSet } from '../../../lib/browser-storage';
import { fetchPublicEvent, fetchPublicPhotos, markSeen, type PublicEvent, type PublicPhoto } from '../../../lib/api/public';

function getDeviceId() {
  const storageKey = 'mome_device_id';
  const existing = safeStorageGet(storageKey);
  if (existing) return existing;

  const created = crypto.randomUUID();
  safeStorageSet(storageKey, created);
  return created;
}

export default function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [error, setError] = useState('');
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(-1);

  async function loadAll() {
    try {
      const deviceId = getDeviceId();
      const eventResponse = await fetchPublicEvent(slug, deviceId);
      const photosResponse = await fetchPublicPhotos(slug);

      setEvent(eventResponse);
      setPhotos(photosResponse.items);

      const seenKey = `mome_last_seen_${slug}`;
      const previousSeen = safeStorageGet(seenKey);
      setLastSeenAt(previousSeen);

      const nowIso = new Date().toISOString();
      await markSeen(slug, deviceId, nowIso);
      safeStorageSet(seenKey, nowIso);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to load event');
    }
  }

  useEffect(() => {
    loadAll();
    const interval = window.setInterval(() => {
      fetchPublicPhotos(slug)
        .then((response) => setPhotos(response.items))
        .catch(() => undefined);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [slug]);

  const newCount = useMemo(() => {
    if (!lastSeenAt) return 0;

    const lastSeenTime = new Date(lastSeenAt).getTime();
    return photos.filter((photo) => new Date(photo.createdAt).getTime() > lastSeenTime).length;
  }, [photos, lastSeenAt]);

  if (!event) {
    return (
      <main className="container stack">
        <h1>Event</h1>
        <p className="muted">{error || 'Loading...'}</p>
      </main>
    );
  }

  return (
    <ThemeProvider theme={event.effectiveTheme}>
      <main className="container stack">
        <EventHeader
          eventDate={event.eventDate}
          hashtag={event.hashtag}
          onUploadClick={() => document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' })}
          photoCount={event.photoCount}
          title={event.title}
          uploadEnabled={event.uploadEnabled}
        />

        <section className="row">
          <NewBadge count={newCount} />
        </section>

        <div id="upload-section">
          <UploadSection disabled={!event.uploadEnabled} onUploaded={loadAll} slug={event.slug} />
        </div>

        <GallerySection
          lastSeenAt={lastSeenAt}
          onLoadMore={async () => {
            const cursor = photos[photos.length - 1]?.id;
            if (!cursor) return;
            const nextPage = await fetchPublicPhotos(slug, cursor);
            setPhotos((previous) => [...previous, ...nextPage.items]);
          }}
          onOpenPhoto={(index) => setSelectedPhotoIndex(index)}
          photos={photos}
        />

        <PhotoViewerModal
          onClose={() => setSelectedPhotoIndex(-1)}
          onSelect={setSelectedPhotoIndex}
          photos={photos}
          selectedIndex={selectedPhotoIndex}
        />

        <footer className="card muted">
          Footer: Share this event link with guests and keep uploads open until expiry.
        </footer>
      </main>
    </ThemeProvider>
  );
}
