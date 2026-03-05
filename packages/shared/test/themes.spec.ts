import { describe, expect, it } from 'vitest';
import { resolveTheme, ThemeKey } from '../src/themes';

describe('resolveTheme', () => {
  it('resolves a known theme key', () => {
    const theme = resolveTheme(ThemeKey.WEDDING);
    expect(theme.key).toBe(ThemeKey.WEDDING);
    expect(theme.palette.accent).toBeTypeOf('string');
  });

  it('applies accent override only', () => {
    const base = resolveTheme(ThemeKey.BIRTHDAY);
    const overridden = resolveTheme(ThemeKey.BIRTHDAY, {
      accentColor: '#5e0b11'
    });

    expect(overridden.palette.accent).toBe('#5e0b11');
    expect(overridden.palette.bg).toBe(base.palette.bg);
    expect(overridden.palette.text).toBe(base.palette.text);
  });

  it('falls back to generic for unknown key', () => {
    const fallback = resolveTheme('UNKNOWN_THEME' as ThemeKey);
    expect(fallback.key).toBe(ThemeKey.GENERIC);
  });
});
