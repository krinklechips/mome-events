import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeKey, resolveTheme } from '@mome/shared';
import { describe, expect, it } from 'vitest';

import { DemoWeddingExperience } from '../components/event/DemoWeddingExperience';
import type { PublicComment, PublicEvent, PublicPhoto } from '../lib/api/public';

const event: PublicEvent = {
  id: 'ev_demo_rsvp',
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
    message: 'Wishing you both joy',
    createdAt: '2026-03-05T10:00:00.000Z'
  }
];

describe('demo wedding RSVP flow', () => {
  it('moves through contact, loading, and success states', async () => {
    const user = userEvent.setup();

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

    await user.click(screen.getByRole('button', { name: 'Wedding RSVP' }));
    expect(screen.getByText('Almost done!')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'guest@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Sending your RSVP')).toBeInTheDocument();

    expect(await screen.findByText('Your RSVP is in', {}, { timeout: 2600 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Website' })).toBeInTheDocument();
  });
});
