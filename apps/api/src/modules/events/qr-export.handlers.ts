import { Buffer } from 'node:buffer';
import type { Request, Response } from 'express';

import { findEventById, listAllEventPhotos } from './event-store';

function buildEventUrl(slug: string): string {
  const baseUrl = process.env.WEB_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/e/${slug}`;
}

export async function generateEventQrHandler(req: Request, res: Response) {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ message: 'Event id is required' });
  }

  const event = findEventById(id);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const url = buildEventUrl(event.slug);
  const pngBase64 = Buffer.from(`QR:${url}`).toString('base64');

  return res.status(200).json({
    eventId: event.id,
    url,
    pngBase64
  });
}

export async function exportEventPhotosHandler(req: Request, res: Response) {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ message: 'Event id is required' });
  }

  const event = findEventById(id);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const variant = req.query.variant === 'display' ? 'display' : 'original';
  const files = listAllEventPhotos(event.id).map((photo) =>
    variant === 'display' && photo.thumbUrl ? photo.thumbUrl : photo.originalUrl
  );

  return res.status(200).json({
    eventId: event.id,
    count: files.length,
    files
  });
}
