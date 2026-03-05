'use client';

import { use, useEffect, useMemo, useState } from 'react';

import { EventHeader } from '../../../components/event/EventHeader';
import { GalleryGrid } from '../../../components/event/GalleryGrid';
import { NewBadge } from '../../../components/event/NewBadge';
import { UploadModal } from '../../../components/event/UploadModal';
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

  async function loadAll() {
    try {
      const deviceId = getDeviceId();
      const eventResponse = await fetchPublicEvent(slug, deviceId);
      const photosResponse = await fetchPublicPhotos(slug);

      setEvent(eventResponse);
      setPhotos(photosResponse.items);

      const seenKey = `mome_last_seen_${slug}`;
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
    const seenKey = `mome_last_seen_${slug}`;
    const lastSeen = safeStorageGet(seenKey);
    if (!lastSeen) return 0;

    const lastSeenTime = new Date(lastSeen).getTime();
    return photos.filter((photo) => new Date(photo.createdAt).getTime() > lastSeenTime).length;
  }, [photos, slug]);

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
