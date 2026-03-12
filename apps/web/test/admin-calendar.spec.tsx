import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AdminCalendarPage from '../app/admin/calendar/page';
import { listAdminEvents } from '../lib/api/admin';

vi.mock('../lib/api/admin', async () => {
  const actual = await vi.importActual('../lib/api/admin');
  return {
    ...actual,
    listAdminEvents: vi.fn()
  };
});

const mockedListAdminEvents = vi.mocked(listAdminEvents);

describe('admin calendar frequency dots', () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  function buildIsoDate(day: number, hour: number) {
    return new Date(year, month, day, hour).toISOString();
  }

  beforeEach(() => {
    mockedListAdminEvents.mockResolvedValue({
      items: [
        {
          id: 'evt_1',
          title: 'Morning class',
          eventDate: buildIsoDate(24, 8),
          expiresAt: '2026-09-24T00:00:00.000Z',
          createdAt: '2026-03-01T00:00:00.000Z',
          status: 'ACTIVE',
          photoCount: 10
        },
        {
          id: 'evt_2',
          title: 'Lunch class',
          eventDate: buildIsoDate(24, 10),
          expiresAt: '2026-09-24T00:00:00.000Z',
          createdAt: '2026-03-01T00:00:00.000Z',
          status: 'ACTIVE',
          photoCount: 14
        },
        {
          id: 'evt_3',
          title: 'Evening class',
          eventDate: buildIsoDate(24, 14),
          expiresAt: '2026-09-24T00:00:00.000Z',
          createdAt: '2026-03-01T00:00:00.000Z',
          status: 'ACTIVE',
          photoCount: 18
        },
        {
          id: 'evt_4',
          title: 'Late class',
          eventDate: buildIsoDate(24, 18),
          expiresAt: '2026-09-24T00:00:00.000Z',
          createdAt: '2026-03-01T00:00:00.000Z',
          status: 'ACTIVE',
          photoCount: 5
        },
        {
          id: 'evt_5',
          title: 'Single class',
          eventDate: buildIsoDate(12, 9),
          expiresAt: '2026-09-24T00:00:00.000Z',
          createdAt: '2026-03-01T00:00:00.000Z',
          status: 'ACTIVE',
          photoCount: 7
        }
      ]
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('shows day-level event frequency dots and overflow count', async () => {
    render(<AdminCalendarPage />);
    await waitFor(() => {
      expect(mockedListAdminEvents).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: /24/ })).toHaveAttribute('data-event-count', '4');
    });

    const heavyDay = screen.getByRole('button', { name: /24/ });
    const heavyDots = heavyDay.querySelectorAll('.calendar-day-dot');

    expect(heavyDay).toHaveAttribute('data-event-count', '4');
    expect(heavyDots).toHaveLength(3);
    expect(heavyDay).toHaveTextContent('+1');

    const lightDay = screen.getByRole('button', { name: /12/ });
    const lightDots = lightDay.querySelectorAll('.calendar-day-dot');

    expect(lightDay).toHaveAttribute('data-event-count', '1');
    expect(lightDots).toHaveLength(1);
  });
});
