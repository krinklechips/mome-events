import { describe, expect, it } from 'vitest';

import { getDemoPreview } from '../lib/demo-preview';

describe('demo preview data', () => {
  it('returns preview payload for supported slugs', () => {
    const preview = getDemoPreview('preview-wedding');
    expect(preview).not.toBeNull();
    expect(preview?.event.slug).toBe('preview-wedding');
    expect(preview?.photos.length).toBeGreaterThan(0);
    expect(preview?.comments.length).toBeGreaterThan(0);
  });

  it('returns null for unknown slugs', () => {
    expect(getDemoPreview('unknown-slug')).toBeNull();
  });
});
