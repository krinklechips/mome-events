'use client';

import { useRouter } from 'next/navigation';

import { CreateEventForm } from '../../../../components/admin/CreateEventForm';
import { createAdminEvent } from '../../../../lib/api/admin';

export default function AdminCreateEventPage() {
  const router = useRouter();

  return (
    <section className="stack">
      <h1>CreateEventForm</h1>
      <CreateEventForm
        onSubmit={async (payload) => {
          const created = await createAdminEvent(payload);
          router.push(`/admin/events/${created.id}`);
        }}
      />
    </section>
  );
}
