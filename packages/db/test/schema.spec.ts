import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function readSchema() {
  const path = join(process.cwd(), 'prisma', 'schema.prisma');
  return readFileSync(path, 'utf8');
}

describe('prisma schema', () => {
  it('defines required core models', () => {
    const schema = readSchema();

    expect(schema).toContain('model Event');
    expect(schema).toContain('model Photo');
    expect(schema).toContain('model Device');
    expect(schema).toContain('model DeviceEventState');
    expect(schema).toContain('model Admin');
  });

  it('defines theme and expiry fields on Event', () => {
    const schema = readSchema();

    expect(schema).toContain('themeKey');
    expect(schema).toContain('themeOverrides');
    expect(schema).toContain('expiresAt');
    expect(schema).toContain('slug');
  });
});
