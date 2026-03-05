'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { EventTable } from '../../../components/admin/EventTable';
import { listAdminEvents, type AdminEvent } from '../../../lib/api/admin';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const response = await listAdminEvents();
      setEvents(response.items);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to load events');
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>EventsDashboard</h1>
        <Link className="button" href="/admin/events/create">
          CreateEventButton
        </Link>
      </div>
      <div className="card muted">EventFilters</div>
      {error ? <p className="muted">{error}</p> : null}
      <EventTable events={events} />
    </section>
  );
}
