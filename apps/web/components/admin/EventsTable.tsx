import Link from 'next/link';

import type { AdminEvent } from '../../lib/api/admin';

export function EventsTable({ events }: { events: AdminEvent[] }) {
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr>
            <th>Event Name</th>
            <th>Event Date</th>
            <th>Status</th>
            <th>Photos</th>
            <th>Created</th>
            <th>Expiry</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td>{event.title}</td>
              <td>{new Date(event.eventDate).toLocaleDateString()}</td>
              <td>{event.status}</td>
              <td>{event.photoCount ?? 0}</td>
              <td>{new Date(event.createdAt).toLocaleDateString()}</td>
              <td>{new Date(event.expiresAt).toLocaleDateString()}</td>
              <td>
                <Link href={`/admin/events/${event.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
