'use client';

import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { resolveTheme, THEME_PRESETS, ThemeKey } from '@mome/shared';
import type { ThemeOverrides } from '@mome/shared';

const THEME_OPTIONS: Array<{ key: ThemeKey; label: string }> = [
  { key: ThemeKey.MINIMAL, label: 'Minimal' },
  { key: ThemeKey.RETRO_GYM, label: 'Retro Gym' },
  { key: ThemeKey.NEON_PARTY, label: 'Neon Party' },
  { key: ThemeKey.WEDDING_ELEGANT, label: 'Wedding Elegant' },
  { key: ThemeKey.YOUTH_POP, label: 'Youth Pop' }
];

export function CreateEventForm({
  onSubmit
}: {
  onSubmit: (payload: {
    title: string;
    eventDate: string;
    hashtag?: string;
    themeKey: ThemeKey;
    accentColor?: string;
    themeOverrides?: ThemeOverrides;
    expiresAt?: string;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [hashtag, setHashtag] = useState('');
  const [themeKey, setThemeKey] = useState<ThemeKey>(ThemeKey.MINIMAL);
  const [accentColor, setAccentColor] = useState('');
  const [secondaryAccentColor, setSecondaryAccentColor] = useState('');
  const [backgroundStyle, setBackgroundStyle] = useState('');
  const [decorativeOverlayEnabled, setDecorativeOverlayEnabled] = useState(true);
  const [expiresAt, setExpiresAt] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const [busy, setBusy] = useState(false);

  const previewOverrides = useMemo(() => {
    const overrides: ThemeOverrides = {};
    if (accentColor) overrides.accentColor = accentColor;
    if (secondaryAccentColor) overrides.secondaryAccentColor = secondaryAccentColor;
    if (backgroundStyle) overrides.backgroundStyle = backgroundStyle;
    if (!decorativeOverlayEnabled) overrides.decorativeOverlayEnabled = false;
    return overrides;
  }, [accentColor, secondaryAccentColor, backgroundStyle, decorativeOverlayEnabled]);

  const mergedTheme = useMemo(() => resolveTheme(themeKey, previewOverrides), [themeKey, previewOverrides]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);

    try {
      const payload: {
        title: string;
        eventDate: string;
        hashtag?: string;
        themeKey: ThemeKey;
        accentColor?: string;
        themeOverrides?: ThemeOverrides;
        expiresAt?: string;
      } = {
        title,
        eventDate,
        themeKey
      };

      if (hashtag) payload.hashtag = hashtag;
      if (expiresAt) payload.expiresAt = expiresAt;
      if (Object.keys(previewOverrides).length) {
        payload.themeOverrides = previewOverrides;
        if (previewOverrides.accentColor) {
          payload.accentColor = previewOverrides.accentColor;
        }
      }

      await onSubmit(payload);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card stack create-event-form" onSubmit={submit}>
      <label>
        Event Name
        <input className="input" onChange={(e) => setTitle(e.target.value)} required value={title} />
      </label>

      <label className="date-field">
        Event Date
        <input className="input" onChange={(e) => setEventDate(e.target.value)} required type="date" value={eventDate} />
      </label>

      <label>
        Tagline/Hashtag
        <input className="input" onChange={(e) => setHashtag(e.target.value)} value={hashtag} />
      </label>

      <label>
        Theme Template
        <select
          aria-label="Theme Template"
          className="select"
          onChange={(event) => setThemeKey(event.target.value as ThemeKey)}
          required
          value={themeKey}
        >
          {THEME_OPTIONS.map((theme) => (
            <option key={theme.key} value={theme.key}>
              {theme.label}
            </option>
          ))}
        </select>
      </label>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>Theme Preview Cards</strong>
        <button className="button secondary" onClick={() => setShowPreview((previous) => !previous)} type="button">
          {showPreview ? 'Hide Preview Theme' : 'Preview Theme'}
        </button>
      </div>

      {showPreview ? (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {THEME_OPTIONS.map((option) => {
            const preset = THEME_PRESETS[option.key];
            const selected = option.key === themeKey;

            return (
              <button
                className="card stack"
                key={option.key}
                onClick={() => setThemeKey(option.key)}
                style={{
                  cursor: 'pointer',
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? preset.palette.accent : preset.palette.divider,
                  background: preset.palette.surface,
                  color: preset.palette.textPrimary,
                  textAlign: 'left'
                }}
                type="button"
              >
                <strong>{preset.name}</strong>
                <div className="row">
                  <span style={{ background: preset.palette.background, width: 20, height: 20, borderRadius: 999 }} />
                  <span style={{ background: preset.palette.accent, width: 20, height: 20, borderRadius: 999 }} />
                  <span style={{ background: preset.palette.secondaryAccent, width: 20, height: 20, borderRadius: 999 }} />
                </div>
                <div className="card" style={{ background: preset.palette.background }}>
                  <p style={{ fontFamily: preset.typography.heading, margin: 0 }}>Sample Header</p>
                  <span
                    className="button"
                    style={{ background: preset.palette.accent, marginTop: 8, padding: '8px 14px', display: 'inline-block' }}
                  >
                    Accent Button
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="card stack" style={{ background: mergedTheme.palette.surface }}>
        <strong>Selected Theme Live Preview</strong>
        <div
          className="card"
          style={{
            background: mergedTheme.palette.background,
            borderColor: mergedTheme.palette.divider,
            color: mergedTheme.palette.textPrimary
          }}
        >
          <p style={{ fontFamily: mergedTheme.typography.heading, marginTop: 0 }}>Event Header Preview</p>
          <p className="muted" style={{ color: mergedTheme.palette.textSecondary }}>
            {mergedTheme.decorativeStyle.backgroundStyle}
          </p>
          <button className="button" style={{ background: mergedTheme.palette.accent }} type="button">
            Upload Button Preview
          </button>
        </div>
      </div>

      <label>
        Accent Color Override
        <input className="input" onChange={(e) => setAccentColor(e.target.value)} placeholder="#ff0000" value={accentColor} />
      </label>

      <label>
        Secondary Accent Override
        <input
          className="input"
          onChange={(e) => setSecondaryAccentColor(e.target.value)}
          placeholder="#00ffaa"
          value={secondaryAccentColor}
        />
      </label>

      <label>
        Background Style (optional)
        <input
          className="input"
          onChange={(e) => setBackgroundStyle(e.target.value)}
          placeholder="paper-grain / dark-glow-gradient / floral-soft-gradient"
          value={backgroundStyle}
        />
      </label>

      <label className="row" style={{ margin: 0 }}>
        <input checked={decorativeOverlayEnabled} onChange={(event) => setDecorativeOverlayEnabled(event.target.checked)} type="checkbox" />
        Decorative overlay enabled
      </label>

      <label className="date-field">
        Expiry Date
        <input className="input" onChange={(e) => setExpiresAt(e.target.value)} type="date" value={expiresAt} />
      </label>

      <button className="button" disabled={busy} type="submit">
        Create Event
      </button>
    </form>
  );
}
