import { beforeEach, describe, expect, it } from 'vitest';

import { ThemeKey } from '@mome/shared';
import { createEvent, addPhoto, resetStore } from '../src/modules/events/event-store';
import {
  getPublicEventHandler,
  getPublicPhotosHandler,
  markDeviceSeenHandler
} from '../src/modules/events/public-events.handlers';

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

describe('public event + gallery + seen', () => {
  beforeEach(() => {
    resetStore();
  });

  it('returns event with effectiveTheme and uploadEnabled', async () => {
    const event = createEvent({
      title: 'Guest Flow Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.YOUTH_POP,
      accentColor: '#ec4899'
    });

    const res = makeRes();

    await getPublicEventHandler(
      { params: { slug: event.slug }, headers: { 'x-device-id': 'dev-a' } } as never,
      res as never
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      slug: event.slug,
      themeKey: ThemeKey.YOUTH_POP,
      uploadEnabled: true,
      photoCount: 0,
      effectiveTheme: expect.objectContaining({ key: ThemeKey.YOUTH_POP })
    });
  });

  it('paginates photos by cursor', async () => {
    const event = createEvent({
      title: 'Photo Paging',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.MINIMAL
    });

    addPhoto({
      eventId: event.id,
      originalUrl: 's3://a',
      thumbUrl: 's3://a-thumb',
      createdAt: '2026-06-10T10:00:02.000Z'
    });
    const middle = addPhoto({
      eventId: event.id,
      originalUrl: 's3://b',
      thumbUrl: 's3://b-thumb',
      createdAt: '2026-06-10T10:00:01.000Z'
    });
    addPhoto({
      eventId: event.id,
      originalUrl: 's3://c',
      thumbUrl: 's3://c-thumb',
      createdAt: '2026-06-10T10:00:00.000Z'
    });

    const firstRes = makeRes();
    await getPublicPhotosHandler({ params: { slug: event.slug }, query: {} } as never, firstRes as never);
    expect(firstRes.statusCode).toBe(200);
    expect((firstRes.body as { items: unknown[] }).items.length).toBe(3);

    const secondRes = makeRes();
    await getPublicPhotosHandler(
      { params: { slug: event.slug }, query: { cursor: middle.id } } as never,
      secondRes as never
    );
    expect(secondRes.statusCode).toBe(200);
    expect((secondRes.body as { items: unknown[] }).items.length).toBe(1);
  });

  it('updates device seen state', async () => {
    const event = createEvent({
      title: 'Seen Marker',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.MINIMAL
    });

    const seenRes = makeRes();
    await markDeviceSeenHandler(
      {
        params: { slug: event.slug },
        headers: { 'x-device-id': 'dev-xyz' },
        body: { lastViewedAt: '2026-06-10T09:00:00.000Z' }
      } as never,
      seenRes as never
    );

    expect(seenRes.statusCode).toBe(200);
    expect(seenRes.body).toMatchObject({
      deviceId: 'dev-xyz',
      eventId: event.id,
      lastViewedAt: '2026-06-10T09:00:00.000Z'
    });
  });
});
