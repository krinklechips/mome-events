import { beforeEach, describe, expect, it } from 'vitest';

import { ThemeKey } from '@mome/shared';
import { createEvent, resetStore } from '../src/modules/events/event-store';
import {
  createPublicCommentHandler,
  getPublicCommentsHandler,
  togglePublicLikeHandler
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

describe('public engagement comments + likes', () => {
  beforeEach(() => {
    resetStore();
  });

  it('creates and returns comments for an event', async () => {
    const event = createEvent({
      title: 'Wishes Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.WEDDING_ELEGANT
    });

    const createRes = makeRes();
    await createPublicCommentHandler(
      {
        params: { slug: event.slug },
        headers: { 'x-device-id': 'dev-1' },
        body: { message: 'Wishing you both a lifetime of love.', authorName: 'Enoch' }
      } as never,
      createRes as never
    );

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body).toMatchObject({
      message: 'Wishing you both a lifetime of love.',
      authorName: 'Enoch'
    });

    const listRes = makeRes();
    await getPublicCommentsHandler({ params: { slug: event.slug } } as never, listRes as never);

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body).toMatchObject({
      items: [
        expect.objectContaining({
          message: 'Wishing you both a lifetime of love.',
          authorName: 'Enoch'
        })
      ]
    });
  });

  it('toggles likes per device and returns aggregate count', async () => {
    const event = createEvent({
      title: 'Likes Event',
      eventDate: '2026-06-10T00:00:00.000Z',
      themeKey: ThemeKey.MINIMAL
    });

    const firstLike = makeRes();
    await togglePublicLikeHandler(
      {
        params: { slug: event.slug },
        headers: { 'x-device-id': 'dev-1' }
      } as never,
      firstLike as never
    );

    expect(firstLike.statusCode).toBe(200);
    expect(firstLike.body).toMatchObject({
      liked: true,
      likeCount: 1
    });

    const secondLike = makeRes();
    await togglePublicLikeHandler(
      {
        params: { slug: event.slug },
        headers: { 'x-device-id': 'dev-2' }
      } as never,
      secondLike as never
    );
    expect(secondLike.body).toMatchObject({ liked: true, likeCount: 2 });

    const unlike = makeRes();
    await togglePublicLikeHandler(
      {
        params: { slug: event.slug },
        headers: { 'x-device-id': 'dev-1' }
      } as never,
      unlike as never
    );
    expect(unlike.body).toMatchObject({ liked: false, likeCount: 1 });
  });
});
