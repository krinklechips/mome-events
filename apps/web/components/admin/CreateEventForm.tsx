'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ThemeKey, ThemeOverrides } from '@mome/shared';
import { THEME_PRESETS } from '@mome/shared';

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
  const [themeKey, setThemeKey] = useState<ThemeKey>('GENERIC' as ThemeKey);
  const [accentColor, setAccentColor] = useState('#5e0b11');
  const [expiresAt, setExpiresAt] = useState('');
  const [busy, setBusy] = useState(false);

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
        themeKey,
        accentColor,
        themeOverrides: { accentColor }
      };

      if (hashtag) payload.hashtag = hashtag;
      if (expiresAt) payload.expiresAt = expiresAt;

      await onSubmit(payload);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label>
        Event Name
        <input className="input" onChange={(e) => setTitle(e.target.value)} required value={title} />
      </label>
      <label>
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
          onChange={(e) => setThemeKey(e.target.value as ThemeKey)}
          value={themeKey}
        >
          {Object.values(THEME_PRESETS).map((theme) => (
            <option key={theme.key} value={theme.key}>
              {theme.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Accent Color Override
        <input className="input" onChange={(e) => setAccentColor(e.target.value)} type="color" value={accentColor} />
      </label>
      <label>
        Expiry Date
        <input className="input" onChange={(e) => setExpiresAt(e.target.value)} type="date" value={expiresAt} />
      </label>
      <button className="button" disabled={busy} type="submit">
        Create Event
      </button>
    </form>
  );
}
