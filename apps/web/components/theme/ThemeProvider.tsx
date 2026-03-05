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
    '--bg': theme.palette.bg,
    '--surface': theme.palette.surface,
    '--text': theme.palette.text,
    '--muted': theme.palette.mutedText,
    '--accent': theme.palette.accent,
    fontFamily: theme.fonts.body === 'display-serif' ? "Georgia, 'Times New Roman', serif" : "'Trebuchet MS', 'Segoe UI', sans-serif"
  } as CSSProperties;

  return <div style={style}>{children}</div>;
}
