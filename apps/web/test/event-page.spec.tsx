import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { resolveTheme, ThemeKey } from '@mome/shared';

import { ThemeProvider } from '../components/theme/ThemeProvider';
import { EventHeader } from '../components/event/EventHeader';

describe('event page components', () => {
  it('applies theme vars and renders header content', () => {
    render(
      <ThemeProvider theme={resolveTheme(ThemeKey.MINIMAL)}>
        <EventHeader
          eventDate="2026-03-05"
          hashtag="#mome"
          heroStyle="clean"
          onAddPhotosClick={() => undefined}
          onViewGalleryClick={() => undefined}
          photoCount={4}
          title="Mome Launch"
          uploadEnabled
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Mome Launch')).toBeInTheDocument();
    expect(screen.getByText('#mome')).toBeInTheDocument();
    expect(screen.getByText(/4 photos shared/i)).toBeInTheDocument();
  });
});
