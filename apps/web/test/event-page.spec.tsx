import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ThemeKey } from '@mome/shared';

import { ThemeProvider } from '../components/theme/ThemeProvider';
import { EventHeader } from '../components/event/EventHeader';

describe('event page components', () => {
  it('applies theme vars and renders header content', () => {
    render(
      <ThemeProvider
        theme={{
          palette: { bg: '#ece6db', surface: '#fff', text: '#111', mutedText: '#555', accent: '#5e0b11' },
          fonts: { heading: 'display', body: 'body' },
          headerStyle: 'classic',
          pattern: 'none',
          key: ThemeKey.GENERIC,
          name: 'Generic'
        }}
      >
        <EventHeader
          eventDate="2026-03-05"
          hashtag="#mome"
          onUploadClick={() => undefined}
          photoCount={4}
          title="Mome Launch"
          uploadEnabled
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Mome Launch')).toBeInTheDocument();
    expect(screen.getByText('#mome')).toBeInTheDocument();
    expect(screen.getByText('Photos: 4')).toBeInTheDocument();
  });
});
