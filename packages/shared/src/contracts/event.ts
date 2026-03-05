import type { ThemeKey, ThemeOverrides } from '../themes';

export type EventSummary = {
  id: string;
  title: string;
  slug: string;
  eventDate: string;
  photoCount: number;
  status: 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
  createdAt: string;
  expiresAt: string;
};

export type CreateEventInput = {
  title: string;
  eventDate: string;
  hashtag?: string;
  accentColor?: string;
  themeKey: ThemeKey;
  themeOverrides?: ThemeOverrides;
  expiresAt?: string;
  passcode?: string;
};

export type PublicEventResponse = {
  id: string;
  slug: string;
  title: string;
  eventDate: string;
  hashtag?: string;
  expiresAt: string;
  uploadEnabled: boolean;
  themeKey: ThemeKey;
  themeOverrides?: ThemeOverrides;
};
