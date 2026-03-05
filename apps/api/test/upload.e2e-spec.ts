import { beforeEach, describe, expect, it } from 'vitest';

import { ThemeKey } from '@mome/shared';
import { createEvent, resetStore } from '../src/modules/events/event-store';
import { uploadCompleteHandler, uploadInitHandler } from '../src/modules/uploads/upload.handlers';

type MockResponse = {
  statusCode: number;
  body: unknown;
  status: (code: number) => MockResponse;
  json: (payload: unknown) => MockResponse;
};

function makeRes(): MockResponse {
  return {
    statusCode: 200,
    body: undefined,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    }
  };
}

describe('upload handlers', () => {
  beforeEach(() => {
    resetStore();
  });

  it('returns signed upload details from init', async () => {
    const event = createEvent({
      title: 'Upload Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.GENERIC
    });

    const res = makeRes();

    await uploadInitHandler(
      {
        params: { slug: event.slug },
        body: { filename: 'guest.jpg', contentType: 'image/jpeg', sizeBytes: 1024 }
      } as never,
      res as never
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      objectKey: expect.stringContaining(`${event.slug}/`),
      uploadUrl: expect.stringContaining('/mome-events/'),
      expiresInSeconds: 900
    });
  });

  it('rejects unsupported file types', async () => {
    const event = createEvent({
      title: 'Type Validation',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.GENERIC
    });

    const res = makeRes();
    await uploadInitHandler(
      {
        params: { slug: event.slug },
        body: { filename: 'guest.gif', contentType: 'image/gif', sizeBytes: 1024 }
      } as never,
      res as never
    );

    expect(res.statusCode).toBe(400);
  });

  it('rejects files larger than 20MB', async () => {
    const event = createEvent({
      title: 'Size Validation',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.GENERIC
    });

    const res = makeRes();
    await uploadInitHandler(
      {
        params: { slug: event.slug },
        body: { filename: 'large.jpg', contentType: 'image/jpeg', sizeBytes: 21 * 1024 * 1024 }
      } as never,
      res as never
    );

    expect(res.statusCode).toBe(400);
  });

  it('blocks upload init for expired events', async () => {
    const event = createEvent({
      title: 'Expired Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.GENERIC,
      expiresAt: '2025-01-01T00:00:00.000Z'
    });

    const res = makeRes();

    await uploadInitHandler(
      {
        params: { slug: event.slug },
        body: { filename: 'guest.jpg', contentType: 'image/jpeg', sizeBytes: 1024 }
      } as never,
      res as never
    );

    expect(res.statusCode).toBe(403);
  });

  it('marks upload complete records as processing', async () => {
    const event = createEvent({
      title: 'Complete Upload',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.GENERIC
    });

    const initRes = makeRes();
    await uploadInitHandler(
      {
        params: { slug: event.slug },
        body: { filename: 'guest.jpg', contentType: 'image/jpeg', sizeBytes: 1024 }
      } as never,
      initRes as never
    );

    const { objectKey } = initRes.body as { objectKey: string };

    const completeRes = makeRes();
    await uploadCompleteHandler(
      {
        params: { slug: event.slug },
        body: { objectKey, sizeBytes: 1024 }
      } as never,
      completeRes as never
    );

    expect(completeRes.statusCode).toBe(202);
    expect(completeRes.body).toMatchObject({
      queued: true,
      status: 'PROCESSING'
    });
  });
});
