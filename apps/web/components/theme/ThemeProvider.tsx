import type { CSSProperties, ReactNode } from 'react';

import type { ThemePreset } from '@mome/shared';

export function ThemeProvider({
  theme,
  children
}: {
  theme: ThemePreset;
  children: ReactNode;
}) {
  const style = {
    '--color-bg': theme.palette.background,
    '--color-surface': theme.palette.surface,
    '--color-surface-elevated': `color-mix(in srgb, ${theme.palette.surface} 88%, white)`,
    '--color-primary': theme.palette.primary,
    '--color-accent': theme.palette.accent,
    '--color-secondary-accent': theme.palette.secondaryAccent,
    '--color-text-primary': theme.palette.textPrimary,
    '--color-text-secondary': theme.palette.textSecondary,
    '--color-divider': theme.palette.divider,
    '--theme-background-style': theme.decorativeStyle.backgroundStyle,
    '--theme-enter-ms': `${theme.animationStyle.sectionEnterMs}ms`,
    '--theme-hover-ms': `${theme.animationStyle.hoverMs}ms`,
    '--theme-hero-style': theme.decorativeStyle.heroStyle,
    '--theme-texture': theme.decorativeStyle.texture,
    '--theme-anim-preset': theme.animationStyle.preset,
    '--theme-heading-font': theme.typography.heading,
    '--theme-body-font': theme.typography.body,
    // Backward-compatible aliases
    '--bg': theme.palette.background,
    '--surface': theme.palette.surface,
    '--surface-elevated': `color-mix(in srgb, ${theme.palette.surface} 88%, white)`,
    '--text': theme.palette.textPrimary,
    '--muted': theme.palette.textSecondary,
    '--accent': theme.palette.accent,
    fontFamily: theme.typography.body
  } as CSSProperties;

  return (
    <div data-theme-key={theme.key} style={style}>
      {children}
    </div>
  );
}
