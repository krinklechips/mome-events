import { describe, expect, it } from 'vitest';

import { healthHandler } from '../src/main';

describe('GET /health', () => {
  it('returns 200 with ok status', async () => {
    let statusCode = 0;
    let payload: unknown;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: unknown) {
        payload = body;
        return this;
      }
    };

    await healthHandler({} as never, res as never);

    expect(statusCode).toBe(200);
    expect(payload).toEqual({ status: 'ok' });
  });
});
