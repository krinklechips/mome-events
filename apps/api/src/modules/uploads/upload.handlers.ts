import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

import { addPhoto, findEventBySlug } from '../events/event-store';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const ALLOWED_CONTENT_TYPES = new Set([
  'image/jpg',
  'image/jpeg',
  'image/png',
  'image/heic',
  'image/heif'
]);

function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now();
}

export async function uploadInitHandler(req: Request, res: Response) {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  if (!slug) {
    return res.status(400).json({ message: 'Event slug is required' });
  }

  const event = findEventBySlug(slug);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  if (isExpired(event.expiresAt)) {
    return res.status(403).json({ message: 'Uploads are disabled for expired events' });
  }

  const filename = String(req.body?.filename || 'upload.jpg');
  const contentType = String(req.body?.contentType || '');
  const sizeBytes = Number(req.body?.sizeBytes || 0);

  if (!ALLOWED_CONTENT_TYPES.has(contentType.toLowerCase())) {
    return res.status(400).json({ message: 'Unsupported image type' });
  }

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    return res.status(400).json({ message: 'Invalid upload size' });
  }

  const objectKey = `${slug}/${randomUUID()}-${filename.replace(/\s+/g, '-')}`;
  const bucket = process.env.S3_BUCKET || 'mome-events';
  const endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000';

  return res.status(200).json({
    objectKey,
    uploadUrl: `${endpoint}/${bucket}/${objectKey}?signature=dev`,
    expiresInSeconds: 900
  });
}

export async function uploadCompleteHandler(req: Request, res: Response) {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  if (!slug) {
    return res.status(400).json({ message: 'Event slug is required' });
  }

  const event = findEventBySlug(slug);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const objectKey = String(req.body?.objectKey || '');
  if (!objectKey) {
    return res.status(400).json({ message: 'objectKey is required' });
  }

  const bucket = process.env.S3_BUCKET || 'mome-events';
  const endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000';
  const originalUrl = `${endpoint}/${bucket}/${objectKey}`;

  const photo = addPhoto({
    eventId: event.id,
    originalUrl,
    thumbUrl: originalUrl,
    status: 'PROCESSING'
  });

  return res.status(202).json({
    id: photo.id,
    status: photo.status,
    queued: true
  });
}
