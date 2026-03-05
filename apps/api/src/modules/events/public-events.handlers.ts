import type { Request, Response } from 'express';

import { resolveTheme } from '@mome/shared';
import {
  countEventPhotos,
  findEventBySlug,
  getDeviceLastViewed,
  listEventPhotos,
  setDeviceLastViewed
} from './event-store';

function uploadEnabled(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() >= Date.now();
}

export async function getPublicEventHandler(req: Request, res: Response) {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  if (!slug) {
    return res.status(400).json({ message: 'Event slug is required' });
  }

  const event = findEventBySlug(slug);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const deviceId = String(req.headers['x-device-id'] || 'anonymous');
  const lastViewedAt = getDeviceLastViewed(event.id, deviceId);

  return res.status(200).json({
    id: event.id,
    slug: event.slug,
    title: event.title,
    eventDate: event.eventDate,
    hashtag: event.hashtag,
    photoCount: countEventPhotos(event.id),
    expiresAt: event.expiresAt,
    uploadEnabled: uploadEnabled(event.expiresAt),
    themeKey: event.themeKey,
    themeOverrides: event.themeOverrides,
    effectiveTheme: resolveTheme(event.themeKey, event.themeOverrides),
    lastViewedAt,
    serverTime: new Date().toISOString()
  });
}

export async function getPublicPhotosHandler(req: Request, res: Response) {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  if (!slug) {
    return res.status(400).json({ message: 'Event slug is required' });
  }

  const event = findEventBySlug(slug);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
  const result = listEventPhotos(event.id, cursor);

  return res.status(200).json(result);
}

export async function markDeviceSeenHandler(req: Request, res: Response) {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  if (!slug) {
    return res.status(400).json({ message: 'Event slug is required' });
  }

  const event = findEventBySlug(slug);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const deviceId = String(req.headers['x-device-id'] || req.body?.deviceId || 'anonymous');
  const viewedAt = String(req.body?.lastViewedAt || new Date().toISOString());

  const state = setDeviceLastViewed(event.id, deviceId, viewedAt);
  return res.status(200).json(state);
}
