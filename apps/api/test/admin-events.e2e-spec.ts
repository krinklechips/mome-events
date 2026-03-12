import { beforeEach, describe, expect, it } from 'vitest';

import {
  adminLoginHandler,
  createAdminEventHandler,
  getAdminEventHandler,
  listAdminEventCommentsHandler,
  listAdminEventsHandler,
  patchAdminEventHandler,
  resetEventStore
} from '../src/modules/events/admin-events.handlers';
import { ThemeKey } from '@mome/shared';
import { addEventComment, findEventById } from '../src/modules/events/event-store';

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

describe('admin auth + events', () => {
  beforeEach(() => {
    resetEventStore();
  });

  it('returns token on admin login', async () => {
    const res = makeRes();

    await adminLoginHandler(
      { body: { email: 'admin@mome.local', password: 'replace-me' } } as never,
      res as never
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ token: expect.any(String) });
  });

  it('creates and lists events', async () => {
    const createRes = makeRes();

    await createAdminEventHandler(
      {
        body: {
          title: 'Riverside Wedding',
          eventDate: '2026-04-12T00:00:00.000Z',
          themeKey: ThemeKey.WEDDING_ELEGANT,
          accentColor: '#5e0b11'
        }
      } as never,
      createRes as never
    );

    expect(createRes.statusCode).toBe(201);

    const listRes = makeRes();
    await listAdminEventsHandler({} as never, listRes as never);

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body).toMatchObject({
      items: [
        expect.objectContaining({
          title: 'Riverside Wedding',
          status: 'ACTIVE'
        })
      ]
    });
  });

  it('returns event details and supports expiry patch', async () => {
    const createRes = makeRes();

    await createAdminEventHandler(
      {
        body: {
          title: 'Corp Summit',
          eventDate: '2026-05-20T00:00:00.000Z',
          themeKey: ThemeKey.MINIMAL,
          accentColor: '#1d4ed8'
        }
      } as never,
      createRes as never
    );

    const created = createRes.body as { id: string };
    const getRes = makeRes();
    await getAdminEventHandler({ params: { id: created.id } } as never, getRes as never);

    expect(getRes.statusCode).toBe(200);
    expect(getRes.body).toMatchObject({ id: created.id, title: 'Corp Summit' });

    const patchRes = makeRes();
    await patchAdminEventHandler(
      {
        params: { id: created.id },
        body: {
          expiresAt: '2026-06-30T00:00:00.000Z',
          themeOverrides: { accentColor: '#123456' }
        }
      } as never,
      patchRes as never
    );

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body).toMatchObject({
      expiresAt: '2026-06-30T00:00:00.000Z',
      themeOverrides: { accentColor: '#123456' }
    });
  });

  it('returns event comments for admin review', async () => {
    const createRes = makeRes();
    await createAdminEventHandler(
      {
        body: {
          title: 'Comment Review Event',
          eventDate: '2026-08-18T00:00:00.000Z',
          themeKey: ThemeKey.WEDDING_ELEGANT,
          accentColor: '#c0267a'
        }
      } as never,
      createRes as never
    );

    const created = createRes.body as { id: string };
    const eventRecord = findEventById(created.id);
    if (!eventRecord) {
      throw new Error('Expected event to exist in store');
    }

    addEventComment({
      eventId: eventRecord.id,
      deviceId: 'device-123',
      authorName: 'Enoch',
      message: 'Congratulations! So happy for both of you.'
    });

    const commentsRes = makeRes();
    await listAdminEventCommentsHandler({ params: { id: created.id } } as never, commentsRes as never);

    expect(commentsRes.statusCode).toBe(200);
    expect(commentsRes.body).toMatchObject({
      items: [
        expect.objectContaining({
          authorName: 'Enoch',
          message: 'Congratulations! So happy for both of you.'
        })
      ]
    });
  });
});
