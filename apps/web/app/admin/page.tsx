'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { EventShowcaseCard } from '../../components/admin/EventShowcaseCard';
import { listAdminEvents, type AdminEvent } from '../../lib/api/admin';

type DateAggregate = {
  count: number;
  nextTitle: string;
  earliestAt: number;
};

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
] as const;

function pad2(value: number) {
  return String(value).padStart(2, '0');
}

function formatDayLabel(date: Date) {
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
}

function formatMonthYear(date: Date) {
  return `${MONTH_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

function formatShortDate(date: Date) {
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDateTime(date: Date) {
  return `${formatShortDate(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function toDateKeyLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateKey(key: string) {
  const [yearText, monthText, dayText] = key.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return new Date();
  }
  return new Date(year, month - 1, day);
}

function getMonthDays(baseDate: Date) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();
  const total = Math.ceil((startOffset + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: total }, (_, index) => {
    const dayNumber = index - startOffset + 1;
    if (dayNumber < 1 || dayNumber > lastDay.getDate()) return null;
    return new Date(year, month, dayNumber);
  });
}

export default function AdminDashboardPage() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [error, setError] = useState('');
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKeyLocal(new Date()));

  useEffect(() => {
    listAdminEvents()
      .then((response) => {
        setEvents(response.items);
        setError('');
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Failed to load dashboard'));
  }, []);

  const kpis = useMemo(() => {
    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const twoWeeksAhead = now + 14 * 24 * 60 * 60 * 1000;

    return {
      active: events.filter((event) => event.status === 'ACTIVE').length,
      photos7d: events.reduce((total, event) => total + (event.photoCount ?? 0), 0),
      uploadsToday: events.filter((event) => new Date(event.createdAt).getTime() >= dayAgo).length,
      expiringSoon: events.filter((event) => new Date(event.expiresAt).getTime() <= twoWeeksAhead).length,
      createdThisWeek: events.filter((event) => new Date(event.createdAt).getTime() >= weekAgo).length
    };
  }, [events]);

  const uploadTrend = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - index));
      date.setHours(0, 0, 0, 0);
      return {
        key: toDateKeyLocal(date),
        label: formatDayLabel(date),
        count: 0
      };
    });

    const counts = new Map(days.map((day) => [day.key, day]));
    events.forEach((event) => {
      const key = toDateKeyLocal(new Date(event.createdAt));
      const target = counts.get(key);
      if (target) {
        target.count += 1;
      }
    });

    const max = Math.max(1, ...days.map((day) => day.count));
    return days.map((day) => ({
      ...day,
      ratio: day.count / max
    }));
  }, [events]);

  const sparklinePoints = useMemo(() => {
    if (uploadTrend.length <= 1) return '0,70 100,70';
    return uploadTrend
      .map((day, index) => {
        const x = (index / (uploadTrend.length - 1)) * 100;
        const y = 100 - day.ratio * 78;
        return `${x},${y}`;
      })
      .join(' ');
  }, [uploadTrend]);

  const topThemes = useMemo(() => {
    const map = new Map<string, number>();
    events.forEach((event) => {
      const key = event.themeKey ?? 'MINIMAL';
      map.set(key, (map.get(key) ?? 0) + 1);
    });

    return Array.from(map.entries())
      .map(([theme, count]) => ({ theme, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 4);
  }, [events]);

  const maxThemeCount = topThemes[0]?.count ?? 1;

  const statusBreakdown = useMemo(() => {
    const active = events.filter((event) => event.status === 'ACTIVE').length;
    const expired = events.filter((event) => event.status === 'EXPIRED').length;
    const archived = events.filter((event) => event.status === 'ARCHIVED').length;
    const total = Math.max(1, active + expired + archived);
    return {
      active,
      expired,
      archived,
      activeRatio: active / total,
      expiredRatio: expired / total,
      archivedRatio: archived / total
    };
  }, [events]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, DateAggregate>();
    for (const event of events) {
      const eventDate = new Date(event.eventDate);
      const key = toDateKeyLocal(eventDate);
      const current = map.get(key);
      const eventAt = eventDate.getTime();
      if (!current) {
        map.set(key, {
          count: 1,
          nextTitle: event.title,
          earliestAt: eventAt
        });
        continue;
      }
      current.count += 1;
      if (eventAt < current.earliestAt) {
        current.earliestAt = eventAt;
        current.nextTitle = event.title;
      }
    }
    return map;
  }, [events]);

  const monthDays = useMemo(() => getMonthDays(visibleMonth), [visibleMonth]);
  const visibleMonthLabel = useMemo(() => formatMonthYear(visibleMonth), [visibleMonth]);

  const upcomingEvents = useMemo(() => {
    const threshold = fromDateKey(selectedDateKey).getTime();
    return [...events]
      .filter((event) => new Date(event.eventDate).getTime() >= threshold)
      .sort((left, right) => new Date(left.eventDate).getTime() - new Date(right.eventDate).getTime())
      .slice(0, 8);
  }, [events, selectedDateKey]);

  const recentActivity = useMemo(() => {
    return [...events]
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
      .slice(0, 6)
      .map((event) => ({
        id: event.id,
        text: `Event created: ${event.title}`,
        createdAt: event.createdAt
      }));
  }, [events]);

  const recentEvents = useMemo(() => {
    return [...events]
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
      .slice(0, 4);
  }, [events]);

  const selectedDateLabel = useMemo(() => formatShortDate(fromDateKey(selectedDateKey)), [selectedDateKey]);

  const handleMonthChange = (delta: number) => {
    setVisibleMonth((current) => {
      const next = new Date(current.getFullYear(), current.getMonth() + delta, 1);
      setSelectedDateKey(toDateKeyLocal(next));
      return next;
    });
  };

  const todayKey = toDateKeyLocal(new Date());

  return (
    <section className="stack admin-dashboard">
      <div className="card admin-page-hero dashboard-header">
        <div className="stack dashboard-header-content">
          <h1 className="admin-h1">Dashboard</h1>
          <p className="admin-muted">Live operational view across events, uploads, and schedules.</p>
        </div>
      </div>

      <div className="dashboard-grid dashboard-kpis">
        <article className="card kpi-card dashboard-span-3">
          <h4 className="admin-section-title">Active events</h4>
          <strong>{kpis.active}</strong>
        </article>
        <article className="card kpi-card dashboard-span-3">
          <h4 className="admin-section-title">Photos uploaded (7d)</h4>
          <strong>{kpis.photos7d}</strong>
        </article>
        <article className="card kpi-card dashboard-span-3">
          <h4 className="admin-section-title">Uploads today</h4>
          <strong>{kpis.uploadsToday}</strong>
        </article>
        <article className="card kpi-card dashboard-span-3">
          <h4 className="admin-section-title">Expiring soon</h4>
          <strong>{kpis.expiringSoon}</strong>
        </article>
      </div>

      <div className="dashboard-grid">
        <section className="card stack dashboard-span-3 dashboard-card">
          <h3 className="admin-section-title">Upload engagement</h3>
          <div className="donut-shell">
            <div className="donut-ring">
              <span>{kpis.createdThisWeek}</span>
              <small>new this week</small>
            </div>
          </div>
          <div className="stack donut-legend">
            <div className="donut-legend-row">
              <span className="admin-muted">Active</span>
              <strong>{statusBreakdown.active}</strong>
            </div>
            <div className="donut-legend-row">
              <span className="admin-muted">Expired</span>
              <strong>{statusBreakdown.expired}</strong>
            </div>
            <div className="donut-legend-row">
              <span className="admin-muted">Archived</span>
              <strong>{statusBreakdown.archived}</strong>
            </div>
          </div>
        </section>

        <section className="card stack dashboard-span-4 dashboard-card">
          <h3 className="admin-section-title">Uploads trend (14 days)</h3>
          <div className="sparkline-shell">
            <svg aria-label="Uploads trend sparkline" className="sparkline-chart" preserveAspectRatio="none" viewBox="0 0 100 100">
              <polyline className="sparkline-line" fill="none" points={sparklinePoints} />
            </svg>
            <div className="row sparkline-labels">
              <small className="admin-muted">{uploadTrend[0]?.label ?? ''}</small>
              <small className="admin-muted">{uploadTrend[Math.floor(uploadTrend.length / 2)]?.label ?? ''}</small>
              <small className="admin-muted">{uploadTrend[uploadTrend.length - 1]?.label ?? ''}</small>
            </div>
          </div>
        </section>

        <section className="card stack dashboard-span-5 dashboard-card dashboard-calendar-card">
          <div className="row dashboard-calendar-head">
            <h3 className="admin-section-title">Calendar</h3>
            <div className="row dashboard-calendar-actions" style={{ gap: 6 }}>
              <button className="icon-button" onClick={() => handleMonthChange(-1)} type="button">
                Prev
              </button>
              <button className="icon-button" onClick={() => handleMonthChange(1)} type="button">
                Next
              </button>
            </div>
          </div>
          <p className="admin-muted">{visibleMonthLabel}</p>
          <div className="dashboard-calendar-weekdays" role="presentation">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>
          <div className="dashboard-calendar-grid">
            {monthDays.map((day, index) => {
              if (!day) {
                return <span className="dashboard-calendar-empty" key={`empty-${index}`} />;
              }
              const dateKey = toDateKeyLocal(day);
              const aggregate = eventsByDate.get(dateKey);
              const eventCount = aggregate?.count ?? 0;
              const visibleDots = Math.min(3, eventCount);
              const overflow = Math.max(0, eventCount - visibleDots);
              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDateKey;

              return (
                <button
                  aria-label={`Day ${day.getDate()}, ${eventCount} event${eventCount === 1 ? '' : 's'}`}
                  className={`dashboard-calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                  data-event-count={eventCount}
                  key={dateKey}
                  onClick={() => setSelectedDateKey(dateKey)}
                  title={eventCount ? `${eventCount} events • Next: ${aggregate?.nextTitle ?? 'n/a'}` : 'No events'}
                  type="button"
                >
                  <span className="dashboard-calendar-day-number">{day.getDate()}</span>
                  <span aria-hidden="true" className="dashboard-calendar-dots">
                    {Array.from({ length: visibleDots }, (_, dotIndex) => (
                      <span className="calendar-day-dot" key={`${dateKey}-dot-${dotIndex}`} />
                    ))}
                    {overflow > 0 ? <span className="calendar-day-dot-more">+{overflow}</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="card stack dashboard-span-6 dashboard-card">
          <h3 className="admin-section-title">Recent activity</h3>
          {recentActivity.length ? (
            recentActivity.map((item) => (
              <div className="activity-row" key={item.id}>
                <p className="admin-body">{item.text}</p>
                <small className="admin-muted">{formatDateTime(new Date(item.createdAt))}</small>
              </div>
            ))
          ) : (
            <p className="admin-muted">No activity yet.</p>
          )}
        </section>

        <section className="card stack dashboard-span-6 dashboard-card">
          <div className="row dashboard-upcoming-head">
            <h3 className="admin-section-title">Upcoming events</h3>
            <Link className="admin-muted dashboard-view-all" href={`/admin/events?from=${selectedDateKey}`}>
              View all
            </Link>
          </div>
          <p className="admin-muted">Filtered from {selectedDateLabel}</p>
          <div className="stack" style={{ gap: 10 }}>
            {upcomingEvents.length ? (
              upcomingEvents.map((event) => (
                <article className="dashboard-upcoming-row" key={event.id}>
                  <div className="stack" style={{ gap: 4 }}>
                    <strong className="admin-body">{event.title}</strong>
                    <small className="admin-muted">{formatDateTime(new Date(event.eventDate))}</small>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="theme-badge">{event.themeKey ?? 'MINIMAL'}</span>
                    <span className={`dashboard-status-chip ${event.status === 'ACTIVE' ? 'active' : 'expired'}`}>{event.status}</span>
                  </div>
                </article>
              ))
            ) : (
              <p className="admin-muted">No upcoming events in this date range.</p>
            )}
          </div>
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="card stack dashboard-span-12 dashboard-card">
          <h3 className="admin-section-title">Recent events</h3>
          {recentEvents.length ? (
            <div className="event-showcase-grid">
              {recentEvents.map((event) => (
                <EventShowcaseCard event={event} key={event.id} />
              ))}
            </div>
          ) : (
            <p className="admin-muted">No events yet.</p>
          )}
        </section>
      </div>

      {topThemes.length ? (
        <section className="card stack dashboard-card">
          <h3 className="admin-section-title">Top themes</h3>
          <div className="stack">
            {topThemes.map((theme) => (
              <div className="theme-bar-row" key={theme.theme}>
                <span>{theme.theme}</span>
                <div className="theme-bar-track">
                  <div className="theme-bar-fill" style={{ width: `${Math.max(8, (theme.count / maxThemeCount) * 100)}%` }} />
                </div>
                <strong>{theme.count}</strong>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {error ? <p className="admin-muted">{error}</p> : null}
    </section>
  );
}
