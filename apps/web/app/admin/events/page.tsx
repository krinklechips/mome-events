'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { EventsTable } from '../../../components/admin/EventsTable';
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
    <main className="container stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>Events</h1>
        <Link className="button" href="/admin/events/new">
          Create Event
        </Link>
      </div>
      {error ? <p className="muted">{error}</p> : null}
      <EventsTable events={events} />
    </main>
  );
}
