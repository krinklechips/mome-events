import React from 'react';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AdminDashboardPage from '../app/admin/page';
import { listAdminEvents } from '../lib/api/admin';

vi.mock('../lib/api/admin', async () => {
  const actual = await vi.importActual('../lib/api/admin');
  return {
    ...actual,
    listAdminEvents: vi.fn()
  };
});

const mockedListAdminEvents = vi.mocked(listAdminEvents);

function buildIsoInCurrentMonth(day: number, hour: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), day, hour, 0, 0, 0).toISOString();
}

describe('admin dashboard calendar', () => {
  beforeEach(() => {
    mockedListAdminEvents.mockResolvedValue({
      items: [
        {
          id: 'evt_1',
          title: 'Morning class',
          eventDate: buildIsoInCurrentMonth(10, 9),
          expiresAt: buildIsoInCurrentMonth(28, 0),
          createdAt: buildIsoInCurrentMonth(2, 10),
          status: 'ACTIVE',
          photoCount: 10,
          themeKey: 'WEDDING_ELEGANT' as any
        },
        {
          id: 'evt_2',
          title: 'Lunch class',
          eventDate: buildIsoInCurrentMonth(10, 12),
          expiresAt: buildIsoInCurrentMonth(28, 0),
          createdAt: buildIsoInCurrentMonth(3, 10),
          status: 'ACTIVE',
          photoCount: 14,
          themeKey: 'WEDDING_ELEGANT' as any
        },
        {
          id: 'evt_3',
          title: 'Evening class',
          eventDate: buildIsoInCurrentMonth(10, 16),
          expiresAt: buildIsoInCurrentMonth(28, 0),
          createdAt: buildIsoInCurrentMonth(4, 10),
          status: 'ACTIVE',
          photoCount: 18,
          themeKey: 'YOUTH_POP' as any
        },
        {
          id: 'evt_4',
          title: 'Late class',
          eventDate: buildIsoInCurrentMonth(10, 19),
          expiresAt: buildIsoInCurrentMonth(28, 0),
          createdAt: buildIsoInCurrentMonth(5, 10),
          status: 'ACTIVE',
          photoCount: 5,
          themeKey: 'YOUTH_POP' as any
        },
        {
          id: 'evt_5',
          title: 'Design review',
          eventDate: buildIsoInCurrentMonth(18, 11),
          expiresAt: buildIsoInCurrentMonth(29, 0),
          createdAt: buildIsoInCurrentMonth(6, 10),
          status: 'ACTIVE',
          photoCount: 7,
          themeKey: 'MINIMAL' as any
        }
      ]
    });
  });

  it('renders event-frequency dots and filters upcoming list by selected date', async () => {
    render(<AdminDashboardPage />);

    await waitFor(() => {
      expect(mockedListAdminEvents).toHaveBeenCalledTimes(1);
    });

    const denseDay = screen.getByRole('button', { name: /day 10/i });
    expect(denseDay).toHaveAttribute('data-event-count', '4');
    expect(denseDay.querySelectorAll('.calendar-day-dot')).toHaveLength(3);
    expect(denseDay).toHaveTextContent('+1');

    fireEvent.click(screen.getByRole('button', { name: /day 18/i }));

    const upcomingHeading = screen.getByRole('heading', { name: 'Upcoming events' });
    const upcomingCard = upcomingHeading.closest('section');
    expect(upcomingCard).toBeTruthy();
    if (!upcomingCard) {
      throw new Error('Upcoming events card is missing');
    }

    await waitFor(() => {
      expect(within(upcomingCard).getByText('Design review')).toBeInTheDocument();
      expect(within(upcomingCard).queryByText('Morning class')).not.toBeInTheDocument();
    });
  });
});
