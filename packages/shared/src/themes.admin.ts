export enum AdminThemeKey {
  STUDIO_FLORAL = 'STUDIO_FLORAL',
  MODERN_MINIMAL = 'MODERN_MINIMAL',
  RETRO_GYM = 'RETRO_GYM'
}

export type AdminThemePreset = {
  key: AdminThemeKey;
  name: string;
  palette: {
    background: string;
    backgroundAlt: string;
    surface: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentSoft: string;
    shadow: string;
  };
  typography: {
    heading: string;
    body: string;
  };
  decorative: {
    overlay: 'floral' | 'soft-blob' | 'none';
    overlayEnabled: boolean;
  };
};

export const ADMIN_THEME_PRESETS: Record<AdminThemeKey, AdminThemePreset> = {
  [AdminThemeKey.STUDIO_FLORAL]: {
    key: AdminThemeKey.STUDIO_FLORAL,
    name: 'Studio Floral',
    palette: {
      background: '#f8f3ef',
      backgroundAlt: '#fdf9f6',
      surface: '#ffffff',
      border: '#eadad1',
      textPrimary: '#2e1e1d',
      textSecondary: '#7b6360',
      accent: '#b44c66',
      accentSoft: '#f2c9d6',
      shadow: 'rgba(76, 37, 53, 0.12)'
    },
    typography: {
      heading: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif',
      body: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif'
    },
    decorative: {
      overlay: 'floral',
      overlayEnabled: true
    }
  },
  [AdminThemeKey.MODERN_MINIMAL]: {
    key: AdminThemeKey.MODERN_MINIMAL,
    name: 'Modern Minimal',
    palette: {
      background: '#f5f6f8',
      backgroundAlt: '#ffffff',
      surface: '#ffffff',
      border: '#dde1e8',
      textPrimary: '#1b1f24',
      textSecondary: '#646b75',
      accent: '#2563eb',
      accentSoft: '#dbeafe',
      shadow: 'rgba(20, 36, 80, 0.1)'
    },
    typography: {
      heading: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif',
      body: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif'
    },
    decorative: {
      overlay: 'none',
      overlayEnabled: false
    }
  },
  [AdminThemeKey.RETRO_GYM]: {
    key: AdminThemeKey.RETRO_GYM,
    name: 'Retro Gym',
    palette: {
      background: '#f4e8d5',
      backgroundAlt: '#fff8e8',
      surface: '#fffdf8',
      border: '#d9c3a5',
      textPrimary: '#2a2a2a',
      textSecondary: '#6b4f3f',
      accent: '#c0392b',
      accentSoft: '#f0c7b8',
      shadow: 'rgba(82, 43, 26, 0.18)'
    },
    typography: {
      heading: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif',
      body: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Helvetica Neue", Arial, sans-serif'
    },
    decorative: {
      overlay: 'soft-blob',
      overlayEnabled: true
    }
  }
};

export function resolveAdminTheme(themeKey: AdminThemeKey | string): AdminThemePreset {
  if ((Object.values(AdminThemeKey) as string[]).includes(themeKey)) {
    return ADMIN_THEME_PRESETS[themeKey as AdminThemeKey];
  }

  return ADMIN_THEME_PRESETS[AdminThemeKey.MODERN_MINIMAL];
}
