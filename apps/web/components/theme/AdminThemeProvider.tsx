'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { AdminThemeKey, type AdminThemePreset, resolveAdminTheme } from '@mome/shared';

const STORAGE_KEY = 'mome_admin_theme_key';

type AdminThemeContextValue = {
  theme: AdminThemePreset;
  setThemeKey: (themeKey: AdminThemeKey) => void;
};

const AdminThemeContext = createContext<AdminThemeContextValue | null>(null);

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKeyState] = useState<AdminThemeKey>(AdminThemeKey.MODERN_MINIMAL);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const resolved = resolveAdminTheme(saved);
    if (resolved.key === AdminThemeKey.STUDIO_FLORAL) {
      // Migrate old default to a stricter SaaS baseline.
      window.localStorage.setItem(STORAGE_KEY, AdminThemeKey.MODERN_MINIMAL);
      setThemeKeyState(AdminThemeKey.MODERN_MINIMAL);
      return;
    }

    setThemeKeyState(resolved.key);
  }, []);

  const value = useMemo<AdminThemeContextValue>(
    () => ({
      theme: resolveAdminTheme(themeKey),
      setThemeKey: (nextThemeKey) => {
        setThemeKeyState(nextThemeKey);
        window.localStorage.setItem(STORAGE_KEY, nextThemeKey);
      }
    }),
    [themeKey]
  );

  const style = {
    '--admin-bg': value.theme.palette.background,
    '--admin-bg-alt': value.theme.palette.backgroundAlt,
    '--admin-surface': value.theme.palette.surface,
    '--admin-border': value.theme.palette.border,
    '--admin-text-primary': value.theme.palette.textPrimary,
    '--admin-text-secondary': value.theme.palette.textSecondary,
    '--admin-accent': value.theme.palette.accent,
    '--admin-accent-soft': value.theme.palette.accentSoft,
    '--admin-shadow': value.theme.palette.shadow,
    '--admin-heading-font': value.theme.typography.heading,
    '--admin-body-font': value.theme.typography.body,
    '--admin-overlay-enabled': value.theme.decorative.overlayEnabled ? 1 : 0,
    '--admin-overlay-style': value.theme.decorative.overlay,
    // map into generic vars so shared primitives follow admin theme
    '--color-bg': value.theme.palette.background,
    '--color-surface': value.theme.palette.surface,
    '--color-primary': value.theme.palette.textPrimary,
    '--color-accent': value.theme.palette.accent,
    '--color-text-primary': value.theme.palette.textPrimary,
    '--color-text-secondary': value.theme.palette.textSecondary,
    '--color-divider': value.theme.palette.border,
    fontFamily: value.theme.typography.body
  } as CSSProperties;

  return (
    <AdminThemeContext.Provider value={value}>
      <div className="admin-theme-root" data-admin-theme={value.theme.key} style={style}>
        {children}
      </div>
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error('useAdminTheme must be used within AdminThemeProvider');
  }

  return context;
}
