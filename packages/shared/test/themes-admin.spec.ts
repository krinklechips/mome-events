import { describe, expect, it } from 'vitest';
import { AdminThemeKey, resolveAdminTheme } from '../src/themes.admin';

describe('resolveAdminTheme', () => {
  it('returns modern minimal by default', () => {
    const theme = resolveAdminTheme('UNKNOWN_THEME');
    expect(theme.key).toBe(AdminThemeKey.MODERN_MINIMAL);
  });

  it('resolves a known admin theme', () => {
    const theme = resolveAdminTheme(AdminThemeKey.RETRO_GYM);
    expect(theme.palette.accent).toBeTypeOf('string');
    expect(theme.decorative.overlayEnabled).toBe(true);
  });
});
