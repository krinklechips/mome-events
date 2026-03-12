'use client';

import { useRouter } from 'next/navigation';

import { CreateEventForm } from '../../../../components/admin/CreateEventForm';
import { createAdminEvent } from '../../../../lib/api/admin';

export default function AdminCreateEventPage() {
  const router = useRouter();

  return (
    <section className="stack create-event-page">
      <div className="card admin-page-hero">
        <div>
          <h1>Create Event</h1>
          <p className="muted">Set event details, select a theme, and generate your shareable link.</p>
        </div>
      </div>
      <CreateEventForm
        onSubmit={async (payload) => {
          const created = await createAdminEvent(payload);
          router.push(`/admin/events/${created.id}`);
        }}
      />
    </section>
  );
}
