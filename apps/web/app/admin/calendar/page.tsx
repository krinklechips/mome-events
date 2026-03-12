'use client';

import { useEffect, useMemo, useState } from 'react';

import { listAdminEvents, type AdminEvent } from '../../../lib/api/admin';

function buildMonthDays(baseDate: Date) {
  const firstDay = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const lastDay = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0);
  return Array.from({ length: lastDay.getDate() }, (_, index) => new Date(baseDate.getFullYear(), baseDate.getMonth(), index + 1));
}

function toDateKeyLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AdminCalendarPage() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateKeyLocal(new Date()));

  useEffect(() => {
    listAdminEvents()
      .then((response) => setEvents(response.items))
      .catch(() => setEvents([]));
  }, []);

  const monthDays = useMemo(() => buildMonthDays(new Date()), []);
  const agenda = useMemo(() => {
    return events
      .filter((event) => toDateKeyLocal(new Date(event.eventDate)) === selectedDate)
      .sort((left, right) => new Date(left.eventDate).getTime() - new Date(right.eventDate).getTime());
  }, [events, selectedDate]);

  const eventFrequencyByDate = useMemo(() => {
    const frequencyByDate = new Map<string, number>();
    for (const event of events) {
      const dateKey = toDateKeyLocal(new Date(event.eventDate));
      frequencyByDate.set(dateKey, (frequencyByDate.get(dateKey) ?? 0) + 1);
    }
    return frequencyByDate;
  }, [events]);

  return (
    <section className="stack">
      <div className="card admin-page-hero">
        <div>
          <h1>Calendar</h1>
          <p className="muted">Month view with event dates and day agenda.</p>
        </div>
      </div>

      <div className="calendar-layout">
        <section className="card">
          <div className="calendar-month-grid">
            {monthDays.map((day) => {
              const key = toDateKeyLocal(day);
              const eventCount = eventFrequencyByDate.get(key) ?? 0;
              const hasEvent = eventCount > 0;
              const selected = selectedDate === key;
              const visibleDots = Math.min(eventCount, 3);
              const overflowCount = Math.max(eventCount - visibleDots, 0);
              return (
                <button
                  className={`calendar-day ${hasEvent ? 'has-event' : ''} ${selected ? 'selected' : ''}`}
                  data-event-count={eventCount}
                  aria-label={`${day.toDateString()}${eventCount ? `, ${eventCount} event${eventCount === 1 ? '' : 's'}` : ', no events'}`}
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  type="button"
                >
                  <span className="calendar-day-content">
                    <span className="calendar-day-number">{day.getDate()}</span>
                    <span aria-hidden="true" className="calendar-day-dots">
                      {Array.from({ length: visibleDots }, (_, index) => (
                        <span className="calendar-day-dot" key={`${key}-dot-${index}`} />
                      ))}
                      {overflowCount > 0 ? <span className="calendar-day-dot-more">+{overflowCount}</span> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card stack">
          <h3 style={{ margin: 0 }}>Agenda</h3>
          <p className="muted" style={{ margin: 0 }}>
            {new Date(selectedDate).toDateString()}
          </p>
          {agenda.length ? (
            agenda.map((event) => (
              <article className="agenda-row" key={event.id}>
                <strong>{event.title}</strong>
                <small className="muted">{new Date(event.eventDate).toLocaleTimeString()}</small>
              </article>
            ))
          ) : (
            <p className="muted">No events scheduled on this day.</p>
          )}
        </section>
      </div>
    </section>
  );
}
