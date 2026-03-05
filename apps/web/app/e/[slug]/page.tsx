'use client';

import { useEffect, useMemo, useState } from 'react';

import { EventHeader } from '../../../components/event/EventHeader';
import { GalleryGrid } from '../../../components/event/GalleryGrid';
import { NewBadge } from '../../../components/event/NewBadge';
import { UploadModal } from '../../../components/event/UploadModal';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';
import { fetchPublicEvent, fetchPublicPhotos, markSeen, type PublicEvent, type PublicPhoto } from '../../../lib/api/public';

function getDeviceId() {
  const storageKey = 'mome_device_id';
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing;

  const created = crypto.randomUUID();
  window.localStorage.setItem(storageKey, created);
  return created;
}

export default function EventPage({ params }: { params: { slug: string } }) {
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [error, setError] = useState('');

  async function loadAll() {
    try {
      const deviceId = getDeviceId();
      const eventResponse = await fetchPublicEvent(params.slug, deviceId);
      const photosResponse = await fetchPublicPhotos(params.slug);

      setEvent(eventResponse);
      setPhotos(photosResponse.items);

      const seenKey = `mome_last_seen_${params.slug}`;
      const nowIso = new Date().toISOString();
      await markSeen(params.slug, deviceId, nowIso);
      window.localStorage.setItem(seenKey, nowIso);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to load event');
    }
  }

  useEffect(() => {
    loadAll();
    const interval = window.setInterval(() => {
      fetchPublicPhotos(params.slug)
        .then((response) => setPhotos(response.items))
        .catch(() => undefined);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [params.slug]);

  const newCount = useMemo(() => {
    const seenKey = `mome_last_seen_${params.slug}`;
    const lastSeen = window.localStorage.getItem(seenKey);
    if (!lastSeen) return 0;

    const lastSeenTime = new Date(lastSeen).getTime();
    return photos.filter((photo) => new Date(photo.createdAt).getTime() > lastSeenTime).length;
  }, [photos, params.slug]);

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
          title={event.title}
          uploadEnabled={event.uploadEnabled}
        />
        <div className="row">
          <UploadModal disabled={!event.uploadEnabled} onUploaded={loadAll} slug={event.slug} />
          <NewBadge count={newCount} />
        </div>
        <GalleryGrid photos={photos} />
      </main>
    </ThemeProvider>
  );
}
