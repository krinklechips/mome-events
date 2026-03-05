import { redirect } from 'next/navigation';

export default function LegacyAdminNewEventPage() {
  redirect('/admin/events/create');
}
