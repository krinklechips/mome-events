'use client';

import { use, useEffect, useMemo, useState } from 'react';

import { EventHeader } from '../../../components/event/EventHeader';
import { GallerySection } from '../../../components/event/GallerySection';
import { DemoWeddingExperience } from '../../../components/event/DemoWeddingExperience';
import { LiveStreamBar } from '../../../components/event/LiveStreamBar';
import { LiveWishesDock } from '../../../components/event/LiveWishesDock';
import { PhotoViewerModal } from '../../../components/event/PhotoViewerModal';
import { SpotlightMode } from '../../../components/event/SpotlightMode';
import { UploadModal } from '../../../components/event/UploadModal';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';
import { safeStorageGet, safeStorageSet } from '../../../lib/browser-storage';
import { getDemoPreview } from '../../../lib/demo-preview';
import {
  createPublicComment,
  fetchPublicComments,
  fetchPublicEvent,
  fetchPublicPhotos,
  markSeen,
  togglePublicLike,
  type PublicComment,
  type PublicEvent,
  type PublicPhoto
} from '../../../lib/api/public';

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
  const previewPayload = useMemo(() => getDemoPreview(slug), [slug]);
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [error, setError] = useState('');
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(-1);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [wishDraft, setWishDraft] = useState('');
  const [likeCount, setLikeCount] = useState(0);
  const [likedByDevice, setLikedByDevice] = useState(false);
  const [commentAuthorName, setCommentAuthorName] = useState<string | null>(null);

  function hydratePreviewPayload() {
    if (!previewPayload) return false;

    setEvent(previewPayload.event);
    setPhotos(previewPayload.photos);
    setComments(previewPayload.comments);
    setLikeCount(previewPayload.event.likeCount ?? 0);
    setLikedByDevice(Boolean(previewPayload.event.likedByDevice));
    setError('');
    return true;
  }

  async function loadAll() {
    if (slug === 'preview-wedding' && hydratePreviewPayload()) {
      return;
    }

    try {
      const deviceId = getDeviceId();
      const [eventResponse, photosResponse, commentsResponse] = await Promise.all([
        fetchPublicEvent(slug, deviceId),
        fetchPublicPhotos(slug),
        fetchPublicComments(slug)
      ]);

      setEvent(eventResponse);
      setPhotos(photosResponse.items);
      setComments(commentsResponse.items);
      setLikeCount(eventResponse.likeCount ?? 0);
      setLikedByDevice(Boolean(eventResponse.likedByDevice));

      const seenKey = `mome_last_seen_${slug}`;
      const previousSeen = safeStorageGet(seenKey);
      setLastSeenAt(previousSeen);

      const nowIso = new Date().toISOString();
      await markSeen(slug, deviceId, nowIso);
      safeStorageSet(seenKey, nowIso);
      setError('');
    } catch (cause) {
      if (hydratePreviewPayload()) {
        return;
      }
      setError(cause instanceof Error ? cause.message : 'Failed to load event');
    }
  }

  useEffect(() => {
    const savedName = safeStorageGet('mome_comment_author_name');
    if (savedName?.trim()) {
      setCommentAuthorName(savedName.trim());
    }
  }, []);

  useEffect(() => {
    loadAll();

    if (slug === 'preview-wedding') {
      return;
    }

    const interval = window.setInterval(() => {
      Promise.all([fetchPublicPhotos(slug), fetchPublicComments(slug)])
        .then(([photosResponse, commentsResponse]) => {
          setPhotos(photosResponse.items);
          setComments(commentsResponse.items);
        })
        .catch(() => undefined);
    }, 9000);

    return () => window.clearInterval(interval);
  }, [slug]);

  const newCount = useMemo(() => {
    const lastSeenTime = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;
    return photos.filter((photo) => (photo.isNew ?? new Date(photo.createdAt).getTime() > lastSeenTime)).length;
  }, [lastSeenAt, photos]);

  if (!event) {
    return (
      <main className="container stack">
        <h1>Event</h1>
        <p className="muted">{error || 'Loading...'}</p>
      </main>
    );
  }

  const isDemoWeddingExperience = event.slug === 'demo-wedding-user-app' || event.slug === 'preview-wedding';
  const isStaticPreview = event.slug === 'preview-wedding';

  return (
    <ThemeProvider theme={event.effectiveTheme}>
      <main className="container stack event-page">
        {isDemoWeddingExperience ? (
          <DemoWeddingExperience
            comments={comments}
            event={event}
            onAddPhotos={() => {
              if (isStaticPreview) {
                setError('Upload is disabled for static preview mode.');
                return;
              }
              setShowUploadModal(true);
            }}
            onOpenPhoto={(index) => setSelectedPhotoIndex(index)}
            onViewGallery={() => document.getElementById('gallery-section')?.scrollIntoView({ behavior: 'smooth' })}
            photos={photos}
          />
        ) : (
          <>
            <EventHeader
              eventDate={event.eventDate}
              hashtag={event.hashtag}
              heroStyle={event.effectiveTheme.decorativeStyle.heroStyle}
              onAddPhotosClick={() => setShowUploadModal(true)}
              onViewGalleryClick={() => document.getElementById('gallery-section')?.scrollIntoView({ behavior: 'smooth' })}
              photoCount={event.photoCount}
              title={event.title}
              uploadEnabled={event.uploadEnabled}
            />

            {photos.length > 0 ? (
              <LiveStreamBar
                newCount={newCount}
                onJumpLatest={() => document.getElementById('gallery-section')?.scrollIntoView({ behavior: 'smooth' })}
                photos={photos}
              />
            ) : null}

            <div id="gallery-section">
              <GallerySection
                lastSeenAt={lastSeenAt}
                onAddPhotos={() => setShowUploadModal(true)}
                onLoadMore={async () => {
                  const cursor = photos[photos.length - 1]?.id;
                  if (!cursor) return;
                  const nextPage = await fetchPublicPhotos(slug, cursor);
                  setPhotos((previous) => [...previous, ...nextPage.items]);
                }}
                onOpenPhoto={(index) => setSelectedPhotoIndex(index)}
                onOpenSpotlight={() => setShowSpotlight(true)}
                photos={photos}
              />
            </div>
          </>
        )}

        <UploadModal
          disabled={!event.uploadEnabled || isStaticPreview}
          onClose={() => setShowUploadModal(false)}
          onUploaded={async () => {
            await loadAll();
            setShowUploadModal(false);
          }}
          open={showUploadModal}
          slug={event.slug}
        />

        <PhotoViewerModal
          onClose={() => setSelectedPhotoIndex(-1)}
          onSelect={setSelectedPhotoIndex}
          photos={photos}
          selectedIndex={selectedPhotoIndex}
        />

        <SpotlightMode onClose={() => setShowSpotlight(false)} open={showSpotlight} photos={photos} />
        <LiveWishesDock
          comments={comments}
          draft={wishDraft}
          likeCount={likeCount}
          likedByDevice={likedByDevice}
          onDraftChange={setWishDraft}
          onSend={async () => {
            const message = wishDraft.trim();
            if (!message) return;

            if (isStaticPreview) {
              setComments((previous) => [
                {
                  id: `preview-comment-${Date.now()}`,
                  authorName: commentAuthorName || 'Guest',
                  message,
                  createdAt: new Date().toISOString()
                },
                ...previous
              ]);
              setWishDraft('');
              return;
            }

            try {
              let authorName = commentAuthorName?.trim() ?? '';
              if (!authorName && typeof window !== 'undefined') {
                const prompted = window.prompt('Enter your name for your comment');
                const normalized = prompted?.trim() ?? '';
                if (!normalized) {
                  setError('Name is required to post a comment.');
                  return;
                }
                authorName = normalized.slice(0, 40);
                setCommentAuthorName(authorName);
                safeStorageSet('mome_comment_author_name', authorName);
              }

              const comment = await createPublicComment(slug, {
                deviceId: getDeviceId(),
                authorName,
                message
              });
              setComments((previous) => [comment, ...previous].slice(0, 40));
              setWishDraft('');
            } catch {
              setError('Could not send your wish. Please try again.');
            }
          }}
          onToggleLike={async () => {
            if (isStaticPreview) {
              setLikedByDevice((previous) => !previous);
              setLikeCount((previous) => previous + (likedByDevice ? -1 : 1));
              return;
            }
            try {
              const response = await togglePublicLike(slug, getDeviceId());
              setLikeCount(response.likeCount);
              setLikedByDevice(response.liked);
            } catch {
              setError('Could not update reaction right now.');
            }
          }}
        />
        {error ? <p className="muted">{error}</p> : null}
      </main>
    </ThemeProvider>
  );
}
