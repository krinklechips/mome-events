import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';

import { ThemeKey } from '@mome/shared';
import { countEventPhotos, createEvent, findEventById, listEventComments, listEvents, patchEvent, resetStore } from './event-store';

function computeStatus(expiresAt: string): 'ACTIVE' | 'EXPIRED' {
  return new Date(expiresAt).getTime() < Date.now() ? 'EXPIRED' : 'ACTIVE';
}

export function resetEventStore() {
  resetStore();
}

export async function adminLoginHandler(req: Request, res: Response) {
  const email = String(req.body?.email || '');
  const password = String(req.body?.password || '');

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@mome.local';
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'replace-me';

  if (email !== adminEmail || password !== adminPassword) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  return res.status(200).json({ token: randomBytes(24).toString('hex') });
}

export async function createAdminEventHandler(req: Request, res: Response) {
  const title = String(req.body?.title || '').trim();
  const eventDate = String(req.body?.eventDate || '').trim();
  const themeKey = req.body?.themeKey as ThemeKey | undefined;

  if (!title || !eventDate || !themeKey) {
    return res.status(400).json({ message: 'title, eventDate, and themeKey are required' });
  }

  const record = createEvent({
    title,
    eventDate,
    hashtag: req.body?.hashtag,
    accentColor: String(req.body?.accentColor || '#5e0b11'),
    themeKey,
    themeOverrides: req.body?.themeOverrides,
    expiresAt: req.body?.expiresAt
  });

  return res.status(201).json({
    ...record,
    status: computeStatus(record.expiresAt),
    link: `/e/${record.slug}`
  });
}

export async function listAdminEventsHandler(_req: Request, res: Response) {
  const items = listEvents().map((event) => ({
    id: event.id,
    slug: event.slug,
    title: event.title,
    eventDate: event.eventDate,
    createdAt: event.createdAt,
    expiresAt: event.expiresAt,
    photoCount: countEventPhotos(event.id),
    themeKey: event.themeKey,
    themeOverrides: event.themeOverrides,
    status: computeStatus(event.expiresAt)
  }));

  return res.status(200).json({ items });
}

export async function getAdminEventHandler(req: Request, res: Response) {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ message: 'Event id is required' });
  }

  const record = findEventById(id);
  if (!record) {
    return res.status(404).json({ message: 'Event not found' });
  }

  return res.status(200).json({
    ...record,
    status: computeStatus(record.expiresAt),
    link: `/e/${record.slug}`
  });
}

export async function patchAdminEventHandler(req: Request, res: Response) {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ message: 'Event id is required' });
  }

  const patch: { expiresAt?: string; themeOverrides?: { accentColor?: string }; accentColor?: string } = {};
  if (req.body?.expiresAt) patch.expiresAt = String(req.body.expiresAt);
  if (req.body?.themeOverrides) patch.themeOverrides = req.body.themeOverrides;
  if (req.body?.accentColor) patch.accentColor = String(req.body.accentColor);

  const record = patchEvent(id, patch);
  if (!record) {
    return res.status(404).json({ message: 'Event not found' });
  }

  return res.status(200).json({
    ...record,
    status: computeStatus(record.expiresAt)
  });
}

export async function listAdminEventCommentsHandler(req: Request, res: Response) {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ message: 'Event id is required' });
  }

  const event = findEventById(id);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  return res.status(200).json({
    items: listEventComments(event.id)
  });
}
