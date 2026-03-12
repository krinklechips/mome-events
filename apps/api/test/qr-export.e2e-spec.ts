import { beforeEach, describe, expect, it } from 'vitest';

import { ThemeKey } from '@mome/shared';
import { addPhoto, createEvent, resetStore } from '../src/modules/events/event-store';
import { exportEventPhotosHandler, generateEventQrHandler } from '../src/modules/events/qr-export.handlers';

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

describe('qr and export handlers', () => {
  beforeEach(() => {
    resetStore();
  });

  it('returns qr payload for an event', async () => {
    const event = createEvent({
      title: 'QR Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.MINIMAL
    });

    const res = makeRes();
    await generateEventQrHandler({ params: { id: event.id } } as never, res as never);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      eventId: event.id,
      url: expect.stringContaining(`/e/${event.slug}`),
      pngBase64: expect.any(String)
    });
  });

  it('returns export payload with photo urls', async () => {
    const event = createEvent({
      title: 'Export Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.MINIMAL
    });

    addPhoto({
      eventId: event.id,
      originalUrl: 'https://cdn.example.com/a.jpg',
      thumbUrl: 'https://cdn.example.com/a-thumb.jpg',
      status: 'READY'
    });

    const res = makeRes();
    await exportEventPhotosHandler({ params: { id: event.id }, query: {} } as never, res as never);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      eventId: event.id,
      count: 1,
      files: ['https://cdn.example.com/a.jpg']
    });
  });
});
