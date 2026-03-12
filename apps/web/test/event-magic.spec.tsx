import React from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EventHeader } from '../components/event/EventHeader';
import { GallerySection } from '../components/event/GallerySection';
import { UploadModal } from '../components/event/UploadModal';

describe('customer magical event ui', () => {
  it('renders hero with add photos and view gallery CTAs', () => {
    render(
      <EventHeader
        eventDate="2026-03-15"
        hashtag="#hp"
        heroStyle="pastel-pattern"
        onAddPhotosClick={() => undefined}
        onViewGalleryClick={() => undefined}
        photoCount={0}
        title="Hp"
        uploadEnabled
      />
    );

    expect(screen.getByRole('button', { name: 'Add Photos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View Gallery' })).toBeInTheDocument();
  });

  it('renders compact gallery toolbar and premium empty state', () => {
    render(
      <GallerySection
        lastSeenAt={null}
        onAddPhotos={() => undefined}
        onLoadMore={async () => undefined}
        onOpenPhoto={() => undefined}
        onOpenSpotlight={() => undefined}
        photos={[]}
      />
    );

    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('No photos yet')).toBeInTheDocument();
    expect(screen.getByText('Be the first to add one from your phone.')).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('shows a spotlight action when photos exist', () => {
    render(
      <GallerySection
        lastSeenAt={null}
        onAddPhotos={() => undefined}
        onLoadMore={async () => undefined}
        onOpenPhoto={() => undefined}
        onOpenSpotlight={() => undefined}
        photos={[
          {
            id: 'p_1',
            originalUrl: 'https://example.com/a.jpg',
            thumbUrl: 'https://example.com/a-thumb.jpg',
            createdAt: '2026-03-06T08:00:00.000Z',
            status: 'READY',
            isNew: false
          }
        ]}
      />
    );

    expect(screen.getByRole('button', { name: 'Spotlight' })).toBeInTheDocument();
  });

  it('renders upload modal with hidden native input style and browse action', () => {
    render(<UploadModal disabled={false} onClose={() => undefined} onUploaded={async () => undefined} open slug="sample" />);

    expect(screen.getByText('Add your photos')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeInTheDocument();
    expect(screen.queryByText('Choose Files')).not.toBeInTheDocument();
    expect(screen.queryByText('Active uploads: 0')).not.toBeInTheDocument();
    expect(screen.getByText('Ready to upload up to 10 photos.')).toBeInTheDocument();
  });
});
