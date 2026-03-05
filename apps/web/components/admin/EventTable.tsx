import Link from 'next/link';

import type { AdminEvent } from '../../lib/api/admin';

export function EventTable({ events }: { events: AdminEvent[] }) {
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr>
            <th>EventName</th>
            <th>EventDate</th>
            <th>PhotoCount</th>
            <th>Status</th>
            <th>ExpiryDate</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td>{event.title}</td>
              <td>{new Date(event.eventDate).toLocaleDateString()}</td>
              <td>{event.photoCount ?? 0}</td>
              <td>{event.status}</td>
              <td>{new Date(event.expiresAt).toLocaleDateString()}</td>
              <td>
                <div className="row">
                  <Link href={`/admin/events/${event.id}`}>Open Event</Link>
                  <button className="button secondary" type="button">
                    View QR
                  </button>
                  <button className="button secondary" type="button">
                    Download Photos
                  </button>
                  <button className="button secondary" type="button">
                    Extend Expiry
                  </button>
                  <button className="button secondary" type="button">
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
