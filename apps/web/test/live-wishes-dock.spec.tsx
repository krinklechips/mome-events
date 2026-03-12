import React from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LiveWishesDock } from '../components/event/LiveWishesDock';

describe('live wishes dock', () => {
  it('renders recent comments and composer actions', () => {
    render(
      <LiveWishesDock
        comments={[
          { id: 'c1', authorName: 'Enoch', message: 'Wishing you both forever happiness.', createdAt: '2026-03-06T10:00:00.000Z' },
          { id: 'c2', authorName: 'Angeline', message: 'So beautiful, congrats.', createdAt: '2026-03-06T10:01:00.000Z' }
        ]}
        draft="Blessings to both of you."
        likeCount={7}
        likedByDevice={false}
        onDraftChange={() => undefined}
        onSend={() => undefined}
        onToggleLike={() => undefined}
      />
    );

    expect(screen.getByText(/Enoch:/i)).toBeInTheDocument();
    expect(screen.getByText(/Angeline:/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Write a wish...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Like 7/ })).toBeInTheDocument();
  });
});
