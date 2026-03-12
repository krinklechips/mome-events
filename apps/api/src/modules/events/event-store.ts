import { randomBytes, randomUUID } from 'node:crypto';

import type { ThemeKey } from '@mome/shared';

export type EventRecord = {
  id: string;
  slug: string;
  title: string;
  eventDate: string;
  hashtag: string | undefined;
  accentColor: string;
  themeKey: ThemeKey;
  themeOverrides: { accentColor?: string } | undefined;
  expiresAt: string;
  createdAt: string;
};

export type PhotoRecord = {
  id: string;
  eventId: string;
  originalUrl: string;
  thumbUrl: string;
  createdAt: string;
  status: 'PROCESSING' | 'READY' | 'BLOCKED';
};

export type CommentRecord = {
  id: string;
  eventId: string;
  deviceId: string;
  authorName: string;
  message: string;
  createdAt: string;
};

type DeviceEventState = {
  deviceId: string;
  eventId: string;
  lastViewedAt: string;
};

type EventLikeState = {
  eventId: string;
  deviceId: string;
  likedAt: string;
};

const events: EventRecord[] = [];
const photos: PhotoRecord[] = [];
const deviceStates: DeviceEventState[] = [];
const comments: CommentRecord[] = [];
const likes: EventLikeState[] = [];
const DEMO_EVENT_SLUG = 'demo-wedding-user-app';

function defaultExpiryISO(now: Date): string {
  const expiry = new Date(now);
  expiry.setMonth(expiry.getMonth() + 6);
  return expiry.toISOString();
}

export function resetStore() {
  events.splice(0, events.length);
  photos.splice(0, photos.length);
  deviceStates.splice(0, deviceStates.length);
  comments.splice(0, comments.length);
  likes.splice(0, likes.length);
}

export function createEvent(input: {
  title: string;
  eventDate: string;
  hashtag?: string;
  accentColor?: string;
  themeKey: ThemeKey;
  themeOverrides?: { accentColor?: string };
  expiresAt?: string;
  slug?: string;
  createdAt?: string;
}): EventRecord {
  const now = input.createdAt ? new Date(input.createdAt) : new Date();
  const record: EventRecord = {
    id: randomUUID(),
    slug: input.slug || randomBytes(8).toString('hex'),
    title: input.title,
    eventDate: input.eventDate,
    hashtag: input.hashtag,
    accentColor: input.accentColor || '#5e0b11',
    themeKey: input.themeKey,
    themeOverrides: input.themeOverrides,
    expiresAt: input.expiresAt || defaultExpiryISO(now),
    createdAt: input.createdAt || now.toISOString()
  };
  events.push(record);
  return record;
}

export function listEvents(): EventRecord[] {
  return [...events];
}

export function findEventById(id: string): EventRecord | undefined {
  return events.find((event) => event.id === id);
}

export function findEventBySlug(slug: string): EventRecord | undefined {
  return events.find((event) => event.slug === slug);
}

export function patchEvent(
  id: string,
  patch: Partial<Pick<EventRecord, 'expiresAt' | 'themeOverrides' | 'accentColor'>>
): EventRecord | undefined {
  const record = findEventById(id);
  if (!record) return undefined;

  if (patch.expiresAt) record.expiresAt = patch.expiresAt;
  if (patch.themeOverrides) record.themeOverrides = patch.themeOverrides;
  if (patch.accentColor) record.accentColor = patch.accentColor;

  return record;
}

export function addPhoto(input: {
  eventId: string;
  originalUrl: string;
  thumbUrl: string;
  createdAt?: string;
  status?: 'PROCESSING' | 'READY' | 'BLOCKED';
}): PhotoRecord {
  const record: PhotoRecord = {
    id: randomUUID(),
    eventId: input.eventId,
    originalUrl: input.originalUrl,
    thumbUrl: input.thumbUrl,
    createdAt: input.createdAt || new Date().toISOString(),
    status: input.status || 'READY'
  };

  photos.push(record);
  return record;
}

export function listEventPhotos(eventId: string, cursor?: string, limit = 30): {
  items: PhotoRecord[];
  nextCursor?: string;
} {
  const sorted = photos
    .filter((photo) => photo.eventId === eventId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const startIndex = cursor ? sorted.findIndex((photo) => photo.id === cursor) + 1 : 0;
  const items = sorted.slice(startIndex, startIndex + limit);
  const nextCursor = startIndex + limit < sorted.length ? items[items.length - 1]?.id : undefined;
  return nextCursor ? { items, nextCursor } : { items };
}

export function listAllEventPhotos(eventId: string): PhotoRecord[] {
  return photos.filter((photo) => photo.eventId === eventId);
}

export function countEventPhotos(eventId: string): number {
  return photos.filter((photo) => photo.eventId === eventId).length;
}

export function setDeviceLastViewed(eventId: string, deviceId: string, viewedAt: string) {
  const existing = deviceStates.find((state) => state.eventId === eventId && state.deviceId === deviceId);
  if (existing) {
    existing.lastViewedAt = viewedAt;
    return existing;
  }

  const state: DeviceEventState = {
    eventId,
    deviceId,
    lastViewedAt: viewedAt
  };
  deviceStates.push(state);
  return state;
}

export function getDeviceLastViewed(eventId: string, deviceId: string): string | undefined {
  return deviceStates.find((state) => state.eventId === eventId && state.deviceId === deviceId)?.lastViewedAt;
}

export function addEventComment(input: {
  eventId: string;
  deviceId: string;
  authorName: string;
  message: string;
}): CommentRecord {
  const record: CommentRecord = {
    id: randomUUID(),
    eventId: input.eventId,
    deviceId: input.deviceId,
    authorName: input.authorName,
    message: input.message,
    createdAt: new Date().toISOString()
  };

  comments.push(record);
  return record;
}

export function listEventComments(eventId: string, limit = 50): CommentRecord[] {
  return comments
    .filter((comment) => comment.eventId === eventId)
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
    .slice(0, limit);
}

export function toggleEventLike(eventId: string, deviceId: string): { liked: boolean; likeCount: number } {
  const existingIndex = likes.findIndex((like) => like.eventId === eventId && like.deviceId === deviceId);
  if (existingIndex >= 0) {
    likes.splice(existingIndex, 1);
    return { liked: false, likeCount: countEventLikes(eventId) };
  }

  likes.push({
    eventId,
    deviceId,
    likedAt: new Date().toISOString()
  });
  return { liked: true, likeCount: countEventLikes(eventId) };
}

export function countEventLikes(eventId: string): number {
  return likes.filter((like) => like.eventId === eventId).length;
}

export function hasDeviceLikedEvent(eventId: string, deviceId: string): boolean {
  return likes.some((like) => like.eventId === eventId && like.deviceId === deviceId);
}

export function ensureDemoEventSeed() {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const existing = findEventBySlug(DEMO_EVENT_SLUG);
  if (existing) {
    return existing;
  }

  const demoEvent = createEvent({
    slug: DEMO_EVENT_SLUG,
    title: 'Emma & James Wedding',
    eventDate: '2026-06-15T16:00:00.000Z',
    hashtag: '#EmmaJamesForever',
    accentColor: '#c04f79',
    themeKey: 'WEDDING_ELEGANT',
    expiresAt: '2027-06-30T00:00:00.000Z',
    createdAt: '2026-03-01T10:00:00.000Z'
  });

  const demoPhotos = [
    'https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1602969975150-24262038bbcb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1696271026740-4c0c1a367f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1760669348993-54637f59b59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1603983856087-c175061451de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    'https://images.unsplash.com/photo-1765084379367-096c126cb3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200'
  ];

  demoPhotos.forEach((url, index) => {
    addPhoto({
      eventId: demoEvent.id,
      originalUrl: url,
      thumbUrl: url,
      createdAt: new Date(Date.UTC(2026, 2, 1 + index, 12, 0, 0)).toISOString()
    });
  });

  const demoComments = [
    { name: 'Angelina', message: 'Wishing you both a lifetime of joy and love.' },
    { name: 'Grace Lim', message: 'So happy for you both. Congratulations!' },
    { name: 'Wo Chee Seng', message: 'Blessings for a beautiful marriage ahead.' }
  ];

  demoComments.forEach((comment) => {
    addEventComment({
      eventId: demoEvent.id,
      deviceId: `demo-${comment.name.toLowerCase().replace(/\s+/g, '-')}`,
      authorName: comment.name,
      message: comment.message
    });
  });

  return demoEvent;
}
