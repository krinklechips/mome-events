import { describe, expect, it } from 'vitest';

import { safeStorageGet } from '../lib/browser-storage';

describe('safeStorageGet', () => {
  it('returns null when window is unavailable', () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error test intentionally removes browser global
    delete globalThis.window;

    expect(safeStorageGet('missing')).toBeNull();

    globalThis.window = originalWindow;
  });
});
