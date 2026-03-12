import type { ThemeKey, ThemeOverrides } from '@mome/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export type AdminEvent = {
  id: string;
  title: string;
  eventDate: string;
  expiresAt: string;
  createdAt: string;
  status: 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
  photoCount?: number;
  slug?: string;
  themeKey?: ThemeKey;
  themeOverrides?: ThemeOverrides;
};

export type AdminEventComment = {
  id: string;
  deviceId: string;
  authorName: string;
  message: string;
  createdAt: string;
};

export async function adminLogin(email: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json() as Promise<{ token: string }>;
}

export async function listAdminEvents() {
  const response = await fetch(`${API_BASE_URL}/admin/events`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Failed to load events');
  return response.json() as Promise<{ items: AdminEvent[] }>;
}

export async function createAdminEvent(input: {
  title: string;
  eventDate: string;
  hashtag?: string;
  accentColor?: string;
  themeKey: ThemeKey;
  themeOverrides?: ThemeOverrides;
  expiresAt?: string;
}) {
  const response = await fetch(`${API_BASE_URL}/admin/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  if (!response.ok) throw new Error('Failed to create event');
  return response.json() as Promise<AdminEvent & { id: string; slug: string }>;
}

export async function getAdminEvent(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/events/${id}`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Failed to load event');
  return response.json() as Promise<AdminEvent & { id: string; slug: string; link: string }>;
}

export async function patchAdminEvent(id: string, patch: { expiresAt?: string; themeOverrides?: ThemeOverrides; accentColor?: string }) {
  const response = await fetch(`${API_BASE_URL}/admin/events/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch)
  });
  if (!response.ok) throw new Error('Failed to patch event');
  return response.json();
}

export async function getEventQr(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/events/${id}/qr`, { method: 'POST' });
  if (!response.ok) throw new Error('Failed to generate QR');
  return response.json() as Promise<{ url: string; pngBase64: string }>;
}

export async function exportEventPhotos(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/events/${id}/export`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Failed to export');
  return response.json() as Promise<{ files: string[]; count: number }>;
}

export async function listAdminEventComments(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/events/${id}/comments`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Failed to load comments');
  return response.json() as Promise<{ items: AdminEventComment[] }>;
}
