import Link from 'next/link';
import type { CSSProperties } from 'react';

import type { AdminEvent } from '../../lib/api/admin';

const COVER_BASE: Record<string, [string, string]> = {
  MINIMAL: ['#e9edf5', '#cad5e8'],
  RETRO_GYM: ['#f0d8bf', '#dda277'],
  NEON_PARTY: ['#3a1a4e', '#0f8ba8'],
  WEDDING_ELEGANT: ['#f8e9df', '#dcb595'],
  YOUTH_POP: ['#ffd2ea', '#ffd899']
};

function hashSeed(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function buildEventCoverStyle(themeKey: string | undefined, eventId: string): string {
  const [from, to] = (COVER_BASE[themeKey ?? 'MINIMAL'] ?? COVER_BASE.MINIMAL) as [string, string];
  const seed = hashSeed(`${themeKey ?? 'MINIMAL'}:${eventId}`);
  const angle = 20 + (seed % 140);
  return `linear-gradient(${angle}deg, ${from} 0%, ${to} 100%)`;
}

function getThemeBadge(themeKey: string | undefined) {
  if (!themeKey) return 'Minimal';
  return themeKey
    .split('_')
    .map((part) => `${part.slice(0, 1)}${part.slice(1).toLowerCase()}`)
    .join(' ');
}

export function EventShowcaseCard({ event }: { event: AdminEvent }) {
  const cover = buildEventCoverStyle(event.themeKey, event.id);
  const isExpired = event.status !== 'ACTIVE';
  const isDemoTemplate = event.slug === 'demo-wedding-user-app';

  const coverStyle = {
    background: cover
  } as CSSProperties;

  return (
    <Link className="event-showcase-card card stack" href={`/admin/events/${event.id}`}>
      <div className="event-showcase-media" style={coverStyle}>
        <span className={`status-pill ${isExpired ? 'expired' : 'active'}`}>{event.status}</span>
        <div className="event-showcase-actions">
          <span className="action-pill">View</span>
          <span className="action-pill">QR</span>
          <span className="action-pill">Download</span>
        </div>
      </div>

      <div className="stack">
        <h3 style={{ margin: 0 }}>{event.title}</h3>
        {isDemoTemplate ? <span className="event-template-badge">Demo Wedding Template</span> : null}
        <p className="muted" style={{ margin: 0 }}>
          {new Date(event.eventDate).toLocaleDateString()} • {event.photoCount ?? 0} photos
        </p>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="theme-badge">{getThemeBadge(event.themeKey)}</span>
          <span className="muted">Expires {new Date(event.expiresAt).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
