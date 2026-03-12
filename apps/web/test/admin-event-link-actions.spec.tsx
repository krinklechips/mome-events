import React from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AdminEventLinkActions } from '../components/admin/AdminEventLinkActions';

describe('admin event link actions', () => {
  it('renders copy and open actions for the event url', () => {
    render(<AdminEventLinkActions eventLink="https://mome.app/e/jae-birthday" onCopy={async () => undefined} />);

    expect(screen.getByRole('button', { name: 'Copy Event Link' })).toBeInTheDocument();
    const openLink = screen.getByRole('link', { name: 'Open Event Page' });
    expect(openLink).toHaveAttribute('href', 'https://mome.app/e/jae-birthday');
    expect(openLink).toHaveAttribute('target', '_blank');
    expect(openLink).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(openLink).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
  });
});
