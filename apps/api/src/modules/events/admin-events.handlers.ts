import { randomBytes, randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

import { ThemeKey } from '@mome/shared';

type EventRecord = {
  id: string;
  slug: string;
  title: string;
  eventDate: string;
  hashtag?: string;
  accentColor: string;
  themeKey: ThemeKey;
  themeOverrides?: { accentColor?: string };
  expiresAt: string;
  createdAt: string;
};

const events: EventRecord[] = [];

function defaultExpiryISO(now: Date): string {
  const expiry = new Date(now);
  expiry.setMonth(expiry.getMonth() + 6);
  return expiry.toISOString();
}

function computeStatus(expiresAt: string): 'ACTIVE' | 'EXPIRED' {
  return new Date(expiresAt).getTime() < Date.now() ? 'EXPIRED' : 'ACTIVE';
}

export function resetEventStore() {
  events.splice(0, events.length);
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
  const now = new Date();
  const title = String(req.body?.title || '').trim();
  const eventDate = String(req.body?.eventDate || '').trim();
  const themeKey = req.body?.themeKey as ThemeKey | undefined;

  if (!title || !eventDate || !themeKey) {
    return res.status(400).json({ message: 'title, eventDate, and themeKey are required' });
  }

  const createdAt = now.toISOString();
  const record: EventRecord = {
    id: randomUUID(),
    slug: randomBytes(8).toString('hex'),
    title,
    eventDate,
    hashtag: req.body?.hashtag,
    accentColor: String(req.body?.accentColor || '#5e0b11'),
    themeKey,
    themeOverrides: req.body?.themeOverrides,
    expiresAt: req.body?.expiresAt || defaultExpiryISO(now),
    createdAt
  };

  events.push(record);

  return res.status(201).json({
    ...record,
    status: computeStatus(record.expiresAt),
    link: `/e/${record.slug}`
  });
}

export async function listAdminEventsHandler(_req: Request, res: Response) {
  const items = events.map((event) => ({
    id: event.id,
    title: event.title,
    eventDate: event.eventDate,
    createdAt: event.createdAt,
    expiresAt: event.expiresAt,
    photoCount: 0,
    status: computeStatus(event.expiresAt)
  }));

  return res.status(200).json({ items });
}

export async function getAdminEventHandler(req: Request, res: Response) {
  const record = events.find((event) => event.id === req.params.id);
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
  const record = events.find((event) => event.id === req.params.id);
  if (!record) {
    return res.status(404).json({ message: 'Event not found' });
  }

  if (req.body?.expiresAt) {
    record.expiresAt = String(req.body.expiresAt);
  }

  if (req.body?.themeOverrides) {
    record.themeOverrides = req.body.themeOverrides;
  }

  if (req.body?.accentColor) {
    record.accentColor = String(req.body.accentColor);
  }

  return res.status(200).json({
    ...record,
    status: computeStatus(record.expiresAt)
  });
}
