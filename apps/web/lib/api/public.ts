import type { ThemeKey, ThemePreset, ThemeOverrides } from '@mome/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export type PublicEvent = {
  id: string;
  slug: string;
  title: string;
  eventDate: string;
  hashtag?: string;
  photoCount: number;
  expiresAt: string;
  uploadEnabled: boolean;
  themeKey: ThemeKey;
  themeOverrides?: ThemeOverrides;
  effectiveTheme: ThemePreset;
  lastViewedAt?: string;
  likeCount?: number;
  likedByDevice?: boolean;
};

export type PublicPhoto = {
  id: string;
  originalUrl: string;
  thumbUrl: string;
  createdAt: string;
  uploaderDeviceId?: string;
  isNew?: boolean;
  status: 'PROCESSING' | 'READY' | 'BLOCKED';
};

export type PublicComment = {
  id: string;
  authorName: string;
  message: string;
  createdAt: string;
};

export async function fetchPublicEvent(slug: string, deviceId?: string): Promise<PublicEvent> {
  const response = await fetch(`${API_BASE_URL}/e/${slug}`, {
    headers: deviceId ? { 'x-device-id': deviceId } : {},
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch event (${response.status})`);
  }

  return response.json();
}

export async function fetchPublicPhotos(slug: string, cursor?: string): Promise<{ items: PublicPhoto[]; nextCursor?: string }> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  const response = await fetch(`${API_BASE_URL}/e/${slug}/photos${query}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Failed to fetch photos (${response.status})`);
  }

  return response.json();
}

export async function initUpload(slug: string, input: { filename: string; contentType: string; sizeBytes: number }) {
  const response = await fetch(`${API_BASE_URL}/e/${slug}/upload/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error(`Upload init failed (${response.status})`);
  }

  return response.json() as Promise<{ objectKey: string; uploadUrl: string }>;
}

export async function completeUpload(slug: string, input: { objectKey: string; sizeBytes: number }) {
  const response = await fetch(`${API_BASE_URL}/e/${slug}/upload/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error(`Upload complete failed (${response.status})`);
  }

  return response.json();
}

export async function markSeen(slug: string, deviceId: string, lastViewedAt: string) {
  await fetch(`${API_BASE_URL}/e/${slug}/device/seen`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-device-id': deviceId
    },
    body: JSON.stringify({ lastViewedAt })
  });
}

export async function fetchPublicComments(slug: string): Promise<{ items: PublicComment[] }> {
  const response = await fetch(`${API_BASE_URL}/e/${slug}/comments`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to fetch comments (${response.status})`);
  }
  return response.json();
}

export async function createPublicComment(slug: string, input: { deviceId: string; authorName?: string; message: string }) {
  const response = await fetch(`${API_BASE_URL}/e/${slug}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-device-id': input.deviceId
    },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error(`Failed to post comment (${response.status})`);
  }

  return response.json() as Promise<PublicComment>;
}

export async function togglePublicLike(slug: string, deviceId: string): Promise<{ liked: boolean; likeCount: number }> {
  const response = await fetch(`${API_BASE_URL}/e/${slug}/reactions/like`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-device-id': deviceId
    },
    body: JSON.stringify({ deviceId })
  });

  if (!response.ok) {
    throw new Error(`Failed to toggle like (${response.status})`);
  }

  return response.json();
}
