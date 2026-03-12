export enum ThemeKey {
  MINIMAL = 'MINIMAL',
  RETRO_GYM = 'RETRO_GYM',
  NEON_PARTY = 'NEON_PARTY',
  WEDDING_ELEGANT = 'WEDDING_ELEGANT',
  YOUTH_POP = 'YOUTH_POP'
}

export type ThemePalette = {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  secondaryAccent: string;
  textPrimary: string;
  textSecondary: string;
  divider: string;
};

export type TypographyStyle = {
  heading: string;
  body: string;
};

export type DecorativeStyle = {
  heroStyle: 'clean' | 'paper-grain' | 'neon-glow' | 'soft-gradient' | 'pastel-pattern';
  backgroundStyle: string;
  texture: 'none' | 'grain' | 'glow' | 'floral' | 'confetti';
};

export type AnimationStyle = {
  preset: 'minimal' | 'punchy' | 'playful';
  sectionEnterMs: number;
  hoverMs: number;
};

export type ThemePreset = {
  key: ThemeKey;
  name: string;
  palette: ThemePalette;
  typography: TypographyStyle;
  decorativeStyle: DecorativeStyle;
  animationStyle: AnimationStyle;
};

export type ThemeOverrides = {
  accentColor?: string;
  secondaryAccentColor?: string;
  backgroundStyle?: string;
  decorativeOverlayEnabled?: boolean;
};

const LEGACY_THEME_ALIASES: Record<string, ThemeKey> = {
  GENERIC: ThemeKey.MINIMAL,
  CORPORATE: ThemeKey.MINIMAL,
  WEDDING: ThemeKey.WEDDING_ELEGANT,
  BIRTHDAY: ThemeKey.YOUTH_POP,
  BABY_SHOWER: ThemeKey.YOUTH_POP,
  GRADUATION: ThemeKey.YOUTH_POP
};

export const THEME_PRESETS: Record<ThemeKey, ThemePreset> = {
  [ThemeKey.MINIMAL]: {
    key: ThemeKey.MINIMAL,
    name: 'Minimal',
    palette: {
      background: '#ffffff',
      surface: '#f5f5f7',
      primary: '#1d1d1f',
      accent: '#0071e3',
      secondaryAccent: '#4da3ff',
      textPrimary: '#1d1d1f',
      textSecondary: '#6e6e73',
      divider: '#d2d2d7'
    },
    typography: {
      heading: "'Avenir Next', 'Segoe UI', sans-serif",
      body: "'Avenir Next', 'Segoe UI', sans-serif"
    },
    decorativeStyle: {
      heroStyle: 'clean',
      backgroundStyle: 'solid-clean',
      texture: 'none'
    },
    animationStyle: {
      preset: 'minimal',
      sectionEnterMs: 320,
      hoverMs: 200
    }
  },
  [ThemeKey.RETRO_GYM]: {
    key: ThemeKey.RETRO_GYM,
    name: 'Retro Gym',
    palette: {
      background: '#f4e8d5',
      surface: '#fff8e8',
      primary: '#2a2a2a',
      accent: '#c0392b',
      secondaryAccent: '#d35400',
      textPrimary: '#2a2a2a',
      textSecondary: '#6b4f3f',
      divider: '#d7c2a5'
    },
    typography: {
      heading: "'Rockwell', 'Roboto Slab', serif",
      body: "'Avenir Next', 'Segoe UI', sans-serif"
    },
    decorativeStyle: {
      heroStyle: 'paper-grain',
      backgroundStyle: 'grain-paper',
      texture: 'grain'
    },
    animationStyle: {
      preset: 'punchy',
      sectionEnterMs: 420,
      hoverMs: 220
    }
  },
  [ThemeKey.NEON_PARTY]: {
    key: ThemeKey.NEON_PARTY,
    name: 'Neon Party',
    palette: {
      background: '#0d0d0d',
      surface: '#141414',
      primary: '#ffffff',
      accent: '#ff2bd6',
      secondaryAccent: '#00e5ff',
      textPrimary: '#ffffff',
      textSecondary: '#cfcfd2',
      divider: '#2b2b2f'
    },
    typography: {
      heading: "'Bebas Neue', 'Arial Narrow', sans-serif",
      body: "'Inter', 'Segoe UI', sans-serif"
    },
    decorativeStyle: {
      heroStyle: 'neon-glow',
      backgroundStyle: 'dark-glow-gradient',
      texture: 'glow'
    },
    animationStyle: {
      preset: 'punchy',
      sectionEnterMs: 420,
      hoverMs: 200
    }
  },
  [ThemeKey.WEDDING_ELEGANT]: {
    key: ThemeKey.WEDDING_ELEGANT,
    name: 'Wedding Elegant',
    palette: {
      background: '#faf6f2',
      surface: '#ffffff',
      primary: '#2d2d2d',
      accent: '#d4a373',
      secondaryAccent: '#e9c9a9',
      textPrimary: '#2d2d2d',
      textSecondary: '#6e6257',
      divider: '#eadfce'
    },
    typography: {
      heading: "'Playfair Display', Georgia, serif",
      body: "'Lato', 'Segoe UI', sans-serif"
    },
    decorativeStyle: {
      heroStyle: 'soft-gradient',
      backgroundStyle: 'floral-soft-gradient',
      texture: 'floral'
    },
    animationStyle: {
      preset: 'minimal',
      sectionEnterMs: 360,
      hoverMs: 220
    }
  },
  [ThemeKey.YOUTH_POP]: {
    key: ThemeKey.YOUTH_POP,
    name: 'Youth Pop',
    palette: {
      background: '#fff9fb',
      surface: '#ffffff',
      primary: '#1d1d1f',
      accent: '#ff5ea8',
      secondaryAccent: '#ffd166',
      textPrimary: '#1d1d1f',
      textSecondary: '#6a5f66',
      divider: '#f3d7e7'
    },
    typography: {
      heading: "'Poppins', 'Avenir Next', sans-serif",
      body: "'Poppins', 'Avenir Next', sans-serif"
    },
    decorativeStyle: {
      heroStyle: 'pastel-pattern',
      backgroundStyle: 'confetti-pastel',
      texture: 'confetti'
    },
    animationStyle: {
      preset: 'playful',
      sectionEnterMs: 380,
      hoverMs: 200
    }
  }
};

function normalizeThemeKey(themeKey: ThemeKey | string): ThemeKey {
  if ((Object.values(ThemeKey) as string[]).includes(themeKey)) {
    return themeKey as ThemeKey;
  }

  return LEGACY_THEME_ALIASES[themeKey] ?? ThemeKey.MINIMAL;
}

export function resolveTheme(themeKey: ThemeKey | string, overrides?: ThemeOverrides): ThemePreset {
  const normalizedKey = normalizeThemeKey(themeKey);
  const preset = THEME_PRESETS[normalizedKey] ?? THEME_PRESETS[ThemeKey.MINIMAL];

  return {
    ...preset,
    palette: {
      ...preset.palette,
      accent: overrides?.accentColor ?? preset.palette.accent,
      secondaryAccent: overrides?.secondaryAccentColor ?? preset.palette.secondaryAccent
    },
    decorativeStyle: {
      ...preset.decorativeStyle,
      backgroundStyle: overrides?.backgroundStyle ?? preset.decorativeStyle.backgroundStyle,
      texture:
        overrides?.decorativeOverlayEnabled === false
          ? 'none'
          : preset.decorativeStyle.texture
    }
  };
}
