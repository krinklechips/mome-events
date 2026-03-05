'use client';

import { use, useEffect, useState } from 'react';

import { ExpiryModal } from '../../../../components/admin/ExpiryModal';
import { QrModal } from '../../../../components/admin/QrModal';
import { exportEventPhotos, getAdminEvent, getEventQr, patchAdminEvent } from '../../../../lib/api/admin';

export default function AdminEventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Awaited<ReturnType<typeof getAdminEvent>> | null>(null);
  const [qr, setQr] = useState<{ url: string; pngBase64: string }>();
  const [showQr, setShowQr] = useState(false);
  const [showExpiry, setShowExpiry] = useState(false);
  const [exportCount, setExportCount] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      const loaded = await getAdminEvent(id);
      setEvent(loaded);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to load event');
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!event) {
    return (
      <section className="stack">
        <h1>EventManagementPage</h1>
        <p className="muted">{error || 'Loading...'}</p>
      </section>
    );
  }

  return (
    <section className="stack">
      <h1>EventManagementPage</h1>

      <section className="card stack">
        <h3>EventOverviewCard</h3>
        <p>{event.title}</p>
        <p className="muted">{event.link}</p>
        <div className="row">
          <button
            className="button"
            onClick={async () => {
              const data = await getEventQr(event.id);
              setQr(data);
              setShowQr(true);
            }}
            type="button"
          >
            Download QR
          </button>
          <button
            className="button secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(event.link);
            }}
            type="button"
          >
            Copy Event Link
          </button>
        </div>
      </section>

      <section className="card stack">
        <h3>EventSettingsPanel</h3>
        <div className="row">
          <button className="button secondary" onClick={() => setShowExpiry(true)} type="button">
            Extend expiry
          </button>
        </div>
      </section>

      <section className="card stack">
        <h3>EventGalleryManager</h3>
        <p className="muted">AdminPhotoGrid (coming from photo API in next iteration)</p>
      </section>

      <section className="card stack">
        <h3>BulkActionsPanel</h3>
        <div className="row">
          <button
            className="button"
            onClick={async () => {
              const data = await exportEventPhotos(event.id);
              setExportCount(data.count);
            }}
            type="button"
          >
            Download all photos
          </button>
          <button className="button secondary" type="button">
            Archive event
          </button>
        </div>
        {exportCount !== null ? <p className="muted">Export includes {exportCount} files.</p> : null}
      </section>

      <QrModal onClose={() => setShowQr(false)} open={showQr} qr={qr} />
      <ExpiryModal
        onClose={() => setShowExpiry(false)}
        onSave={async (expiresAt) => {
          await patchAdminEvent(event.id, { expiresAt });
          setShowExpiry(false);
          await load();
        }}
        open={showExpiry}
      />
    </section>
  );
}
