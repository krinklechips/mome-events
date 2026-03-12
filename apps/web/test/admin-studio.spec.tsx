import React from 'react';

import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AdminEvent } from '../lib/api/admin';
import { AdminTopHeroBar } from '../components/admin/AdminTopHeroBar';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { buildEventCoverStyle, EventShowcaseCard } from '../components/admin/EventShowcaseCard';
import { UploadSection } from '../components/event/UploadSection';

let mockedPathname = '/admin';

vi.mock('next/navigation', async () => {
  const actual = await vi.importActual('next/navigation');
  return {
    ...actual,
    usePathname: () => mockedPathname
  };
});

describe('admin studio ui', () => {
  beforeEach(() => {
    mockedPathname = '/admin';
  });

  it('shows Themes in admin navigation', () => {
    render(<AdminSidebar />);
    expect(screen.getByRole('link', { name: 'Themes' })).toBeInTheDocument();
  });

  it('renders a rectangular topbar variant', () => {
    render(<AdminTopHeroBar />);
    const topbar = screen.getByRole('banner');
    expect(topbar).toHaveClass('admin-topbar-rect');
    expect(topbar).toHaveClass('admin-topbar-full');
    expect(screen.queryByRole('navigation', { name: 'Top navigation' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create Event' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Global search' })).toBeInTheDocument();
  });

  it('highlights the active sidebar route using the current pathname', () => {
    mockedPathname = '/admin/calendar';
    const { container } = render(<AdminSidebar />);
    const sidebar = container.querySelector('.admin-sidebar');
    if (!(sidebar instanceof HTMLElement)) {
      throw new Error('Sidebar did not render');
    }

    const dashboardLink = within(sidebar).getByRole('link', { name: 'Dashboard' });
    const calendarLink = within(sidebar).getByRole('link', { name: 'Calendar' });
    expect(calendarLink).toHaveClass('active');
    expect(dashboardLink).not.toHaveClass('active');
  });

  it('renders production upload copy instead of scaffolding labels', () => {
    render(<UploadSection disabled={false} onUploaded={async () => undefined} slug="abc" />);
    expect(screen.queryByText('UploadSection')).not.toBeInTheDocument();
    expect(screen.getByText('Drag photos here or tap to browse')).toBeInTheDocument();
  });

  it('generates deterministic event card cover styles', () => {
    const first = buildEventCoverStyle('RETRO_GYM', 'evt_1');
    const second = buildEventCoverStyle('RETRO_GYM', 'evt_1');
    const third = buildEventCoverStyle('NEON_PARTY', 'evt_1');

    expect(first).toBe(second);
    expect(third).not.toBe(first);
  });

  it('renders an event showcase card with key metadata', () => {
    const event: AdminEvent = {
      id: 'evt_1',
      title: 'Jae Birthday',
      eventDate: '2026-06-10T00:00:00.000Z',
      expiresAt: '2026-12-10T00:00:00.000Z',
      createdAt: '2026-03-05T00:00:00.000Z',
      status: 'ACTIVE',
      photoCount: 42,
      themeKey: 'YOUTH_POP' as any
    };

    render(<EventShowcaseCard event={event} />);

    expect(screen.getByText('Jae Birthday')).toBeInTheDocument();
    expect(screen.getByText('ACTIVE')).toBeInTheDocument();
    expect(screen.getByText(/42 photos/i, { selector: 'p' })).toBeInTheDocument();
  });
});
