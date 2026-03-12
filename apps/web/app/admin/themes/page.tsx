'use client';

import { ADMIN_THEME_PRESETS, AdminThemeKey } from '@mome/shared';

import { useAdminTheme } from '../../../components/theme/AdminThemeProvider';

export default function AdminThemesPage() {
  const { theme, setThemeKey } = useAdminTheme();

  return (
    <section className="stack">
      <div className="card admin-page-hero">
        <div>
          <h1>Themes</h1>
          <p className="muted">Pick the default admin theme and preview palette personality.</p>
        </div>
      </div>

      <div className="event-showcase-grid">
        {Object.values(ADMIN_THEME_PRESETS).map((preset) => {
          const isActive = preset.key === theme.key;

          return (
            <article className="card stack theme-preset-card" key={preset.key}>
              <div className="theme-preset-preview" style={{ background: `linear-gradient(140deg, ${preset.palette.background}, ${preset.palette.accentSoft})` }} />
              <div className="row">
                <span className="theme-chip" style={{ background: preset.palette.background }} />
                <span className="theme-chip" style={{ background: preset.palette.accent }} />
                <span className="theme-chip" style={{ background: preset.palette.accentSoft }} />
              </div>
              <h3 style={{ margin: 0 }}>{preset.name}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {preset.decorative.overlayEnabled ? `Decorative overlay: ${preset.decorative.overlay}` : 'Decorative overlay: off'}
              </p>
              <button
                className={`button ${isActive ? 'secondary' : ''}`}
                disabled={isActive}
                onClick={() => setThemeKey(preset.key as AdminThemeKey)}
                type="button"
              >
                {isActive ? 'Current Default' : 'Set as Default'}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
