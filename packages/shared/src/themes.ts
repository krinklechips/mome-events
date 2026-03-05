export enum ThemeKey {
  WEDDING = 'WEDDING',
  BIRTHDAY = 'BIRTHDAY',
  CORPORATE = 'CORPORATE',
  GRADUATION = 'GRADUATION',
  BABY_SHOWER = 'BABY_SHOWER',
  GENERIC = 'GENERIC'
}

export type ThemePalette = {
  bg: string;
  surface: string;
  text: string;
  mutedText: string;
  accent: string;
};

export type ThemeFonts = {
  heading: string;
  body: string;
};

export type HeaderStyle = 'classic' | 'centered' | 'split';
export type PatternToken = 'none' | 'subtleDots' | 'softWaves';

export type ThemePreset = {
  key: ThemeKey;
  name: string;
  palette: ThemePalette;
  fonts: ThemeFonts;
  headerStyle: HeaderStyle;
  pattern: PatternToken;
};

export type ThemeOverrides = {
  accentColor?: string;
};

export const THEME_PRESETS: Record<ThemeKey, ThemePreset> = {
  [ThemeKey.WEDDING]: {
    key: ThemeKey.WEDDING,
    name: 'Wedding',
    palette: {
      bg: '#f7f3ef',
      surface: '#ffffff',
      text: '#2b1a1d',
      mutedText: '#7b6567',
      accent: '#8f3f4a'
    },
    fonts: { heading: 'display-serif', body: 'clean-sans' },
    headerStyle: 'centered',
    pattern: 'softWaves'
  },
  [ThemeKey.BIRTHDAY]: {
    key: ThemeKey.BIRTHDAY,
    name: 'Birthday',
    palette: {
      bg: '#fff7ed',
      surface: '#ffffff',
      text: '#2b2118',
      mutedText: '#7a6650',
      accent: '#d97706'
    },
    fonts: { heading: 'rounded-sans', body: 'clean-sans' },
    headerStyle: 'classic',
    pattern: 'subtleDots'
  },
  [ThemeKey.CORPORATE]: {
    key: ThemeKey.CORPORATE,
    name: 'Corporate',
    palette: {
      bg: '#f5f7fa',
      surface: '#ffffff',
      text: '#10243e',
      mutedText: '#5b6f85',
      accent: '#1d4ed8'
    },
    fonts: { heading: 'modern-sans', body: 'modern-sans' },
    headerStyle: 'split',
    pattern: 'none'
  },
  [ThemeKey.GRADUATION]: {
    key: ThemeKey.GRADUATION,
    name: 'Graduation',
    palette: {
      bg: '#f8f6ef',
      surface: '#ffffff',
      text: '#1f2332',
      mutedText: '#656b83',
      accent: '#7c3aed'
    },
    fonts: { heading: 'display-serif', body: 'clean-sans' },
    headerStyle: 'classic',
    pattern: 'softWaves'
  },
  [ThemeKey.BABY_SHOWER]: {
    key: ThemeKey.BABY_SHOWER,
    name: 'Baby Shower',
    palette: {
      bg: '#fef6fb',
      surface: '#ffffff',
      text: '#3a2a38',
      mutedText: '#8a7487',
      accent: '#ec4899'
    },
    fonts: { heading: 'rounded-sans', body: 'clean-sans' },
    headerStyle: 'centered',
    pattern: 'subtleDots'
  },
  [ThemeKey.GENERIC]: {
    key: ThemeKey.GENERIC,
    name: 'Generic',
    palette: {
      bg: '#ece6db',
      surface: '#ffffff',
      text: '#2a1a1a',
      mutedText: '#6e5c5c',
      accent: '#5e0b11'
    },
    fonts: { heading: 'clean-sans', body: 'clean-sans' },
    headerStyle: 'classic',
    pattern: 'none'
  }
};

export function resolveTheme(themeKey: ThemeKey, overrides?: ThemeOverrides): ThemePreset {
  const preset = THEME_PRESETS[themeKey] ?? THEME_PRESETS[ThemeKey.GENERIC];

  if (!overrides?.accentColor) {
    return preset;
  }

  return {
    ...preset,
    palette: {
      ...preset.palette,
      accent: overrides.accentColor
    }
  };
}
