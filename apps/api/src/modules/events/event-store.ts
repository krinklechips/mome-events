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

type DeviceEventState = {
  deviceId: string;
  eventId: string;
  lastViewedAt: string;
};

const events: EventRecord[] = [];
const photos: PhotoRecord[] = [];
const deviceStates: DeviceEventState[] = [];

function defaultExpiryISO(now: Date): string {
  const expiry = new Date(now);
  expiry.setMonth(expiry.getMonth() + 6);
  return expiry.toISOString();
}

export function resetStore() {
  events.splice(0, events.length);
  photos.splice(0, photos.length);
  deviceStates.splice(0, deviceStates.length);
}

export function createEvent(input: {
  title: string;
  eventDate: string;
  hashtag?: string;
  accentColor?: string;
  themeKey: ThemeKey;
  themeOverrides?: { accentColor?: string };
  expiresAt?: string;
}): EventRecord {
  const now = new Date();
  const record: EventRecord = {
    id: randomUUID(),
    slug: randomBytes(8).toString('hex'),
    title: input.title,
    eventDate: input.eventDate,
    hashtag: input.hashtag,
    accentColor: input.accentColor || '#5e0b11',
    themeKey: input.themeKey,
    themeOverrides: input.themeOverrides,
    expiresAt: input.expiresAt || defaultExpiryISO(now),
    createdAt: now.toISOString()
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
