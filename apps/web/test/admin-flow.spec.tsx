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
});
