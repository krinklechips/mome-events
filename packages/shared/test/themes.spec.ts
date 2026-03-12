import { describe, expect, it } from 'vitest';
import { resolveTheme, ThemeKey } from '../src/themes';

describe('resolveTheme', () => {
  it('resolves a known theme key', () => {
    const theme = resolveTheme(ThemeKey.MINIMAL);
    expect(theme.key).toBe(ThemeKey.MINIMAL);
    expect(theme.palette.accent).toBeTypeOf('string');
    expect(theme.palette.background).toBeTypeOf('string');
    expect(theme.palette.textPrimary).toBeTypeOf('string');
  });

  it('applies accent and secondary accent overrides', () => {
    const base = resolveTheme(ThemeKey.NEON_PARTY);
    const overridden = resolveTheme(ThemeKey.NEON_PARTY, {
      accentColor: '#5e0b11'
    });

    expect(overridden.palette.accent).toBe('#5e0b11');
    expect(overridden.palette.secondaryAccent).toBe(base.palette.secondaryAccent);

    const second = resolveTheme(ThemeKey.NEON_PARTY, {
      accentColor: '#5e0b11',
      secondaryAccentColor: '#ff9900'
    });
    expect(second.palette.secondaryAccent).toBe('#ff9900');
  });

  it('applies background style override', () => {
    const overridden = resolveTheme(ThemeKey.RETRO_GYM, {
      backgroundStyle: 'pattern-dots'
    });
    expect(overridden.decorativeStyle.backgroundStyle).toBe('pattern-dots');
  });

  it('supports disabling decorative overlay texture', () => {
    const overridden = resolveTheme(ThemeKey.RETRO_GYM, {
      decorativeOverlayEnabled: false
    });
    expect(overridden.decorativeStyle.texture).toBe('none');
  });

  it('falls back to generic for unknown key', () => {
    const fallback = resolveTheme('UNKNOWN_THEME' as ThemeKey);
    expect(fallback.key).toBe(ThemeKey.MINIMAL);
  });
});
