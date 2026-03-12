import React from "react";

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CreateEventForm } from '../components/admin/CreateEventForm';

describe('admin create event form', () => {
  it('shows required theme dropdown and create button', () => {
    render(<CreateEventForm onSubmit={async () => undefined} />);

    expect(screen.getByLabelText('Theme Template')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Event' })).toBeInTheDocument();
  });

  it('marks form and expiry field for safe date-picker layering', () => {
    render(<CreateEventForm onSubmit={async () => undefined} />);

    const createButtons = screen.getAllByRole('button', { name: 'Create Event' });
    const form = createButtons[0]?.closest('form');
    expect(form).toHaveClass('create-event-form');

    const expiryInput = screen.getAllByLabelText('Expiry Date')[0];
    expect(expiryInput).toBeDefined();
    if (!expiryInput) {
      throw new Error('Missing expiry date input');
    }
    expect(expiryInput).toBeInTheDocument();
    expect(expiryInput.closest('label')).toHaveClass('date-field');
  });
});
