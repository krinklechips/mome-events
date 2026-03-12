import React from 'react';

import { render, screen } from '@testing-library/react';
import { ThemeKey, resolveTheme } from '@mome/shared';
import { describe, expect, it } from 'vitest';

import { DemoWeddingExperience } from '../components/event/DemoWeddingExperience';
import type { PublicComment, PublicEvent, PublicPhoto } from '../lib/api/public';

const event: PublicEvent = {
  id: 'ev_demo',
  slug: 'demo-wedding-user-app',
  title: 'Emma & James',
  eventDate: '2026-06-15T00:00:00.000Z',
  hashtag: '#EmmaJames2026',
  photoCount: 4,
  expiresAt: '2026-12-31T00:00:00.000Z',
  uploadEnabled: true,
  themeKey: ThemeKey.WEDDING_ELEGANT,
  effectiveTheme: resolveTheme(ThemeKey.WEDDING_ELEGANT)
};

const photos: PublicPhoto[] = [
  {
    id: 'p_1',
    originalUrl: 'https://example.com/original-1.jpg',
    thumbUrl: 'https://example.com/thumb-1.jpg',
    createdAt: '2026-03-05T09:00:00.000Z',
    status: 'READY'
  }
];

const comments: PublicComment[] = [
  {
    id: 'c_1',
    authorName: 'Sarah',
    message: 'Wishing you a lifetime of happiness',
    createdAt: '2026-03-05T10:00:00.000Z'
  },
  {
    id: 'c_2',
    authorName: 'David',
    message: 'Congratulations and best wishes',
    createdAt: '2026-03-05T10:02:00.000Z'
  }
];

describe('demo wedding motion system', () => {
  it('renders motion-enabled layers and animated cards', () => {
    render(
      <DemoWeddingExperience
        comments={comments}
        event={event}
        onAddPhotos={() => undefined}
        onOpenPhoto={() => undefined}
        onViewGallery={() => undefined}
        photos={photos}
      />
    );

    expect(screen.getByTestId('demo-wedding-root')).toHaveClass('motion-enabled');
    expect(screen.getByTestId('demo-wedding-hero')).toHaveClass('parallax-active');
    expect(screen.getByTestId('demo-wedding-scroll-indicator')).toBeInTheDocument();
    expect(screen.getAllByTestId('demo-blessing-chip')[0]).toHaveClass('is-floating');
    expect(screen.getAllByTestId('demo-gallery-card')[0]).toHaveClass('is-revealing');
  });
});
