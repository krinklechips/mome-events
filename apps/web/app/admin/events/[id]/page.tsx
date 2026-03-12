'use client';

import { use, useEffect, useState } from 'react';

import { AdminEventLinkActions } from '../../../../components/admin/AdminEventLinkActions';
import { buildEventCoverStyle } from '../../../../components/admin/EventShowcaseCard';
import { ExpiryModal } from '../../../../components/admin/ExpiryModal';
import { QrModal } from '../../../../components/admin/QrModal';
import { exportEventPhotos, getAdminEvent, getEventQr, listAdminEventComments, patchAdminEvent, type AdminEventComment } from '../../../../lib/api/admin';

export default function AdminEventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Awaited<ReturnType<typeof getAdminEvent>> | null>(null);
  const [qr, setQr] = useState<{ url: string; pngBase64: string }>();
  const [showQr, setShowQr] = useState(false);
  const [showExpiry, setShowExpiry] = useState(false);
  const [exportCount, setExportCount] = useState<number | null>(null);
  const [comments, setComments] = useState<AdminEventComment[]>([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function formatDate(value: string) {
    const date = new Date(value);
    return `${String(date.getDate()).padStart(2, '0')} ${date.toLocaleString('en-US', { month: 'short' })} ${date.getFullYear()}`;
  }

  function formatDateTime(value: string) {
    const date = new Date(value);
    return `${formatDate(value)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  async function load() {
    try {
      const [loaded, commentsResponse] = await Promise.all([getAdminEvent(id), listAdminEventComments(id)]);
      setEvent(loaded);
      setComments(commentsResponse.items);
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
        <h1>Event Detail</h1>
        <p className="muted">{error || 'Loading...'}</p>
      </section>
    );
  }

  const previewCoverStyle = {
    background: buildEventCoverStyle(event.themeKey, event.id)
  };

  return (
    <section className="stack admin-event-detail-page">
      <section className="admin-event-header">
        <div className="stack admin-event-header-main" style={{ gap: 10 }}>
          <small className="admin-muted admin-eyebrow">Event Operations</small>
          <h1 className="admin-h1" style={{ margin: 0 }}>
            {event.title}
          </h1>
          <div className="row admin-event-header-meta">
            <span className={`dashboard-status-chip ${event.status === 'ACTIVE' ? 'active' : 'expired'}`}>{event.status}</span>
            <span className="admin-muted">Date {formatDate(event.eventDate)}</span>
            <span className="admin-muted">Expiry {formatDate(event.expiresAt)}</span>
            {event.slug === 'demo-wedding-user-app' ? <span className="event-template-badge">Demo Wedding Template</span> : null}
          </div>
        </div>
        <div className="admin-event-primary-actions admin-event-actions-premium">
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
          <AdminEventLinkActions
            eventLink={event.link}
            onCopy={async () => {
              await navigator.clipboard.writeText(event.link);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1300);
            }}
          />
          {copied ? (
            <small className="admin-muted admin-copy-confirm">
              Event link copied.
            </small>
          ) : null}
        </div>
      </section>

      <section className="card stack admin-event-hero admin-event-hero-premium">
        <div className="admin-event-preview-row">
          <div className="stack admin-event-hero-main">
            <div className="admin-event-kpi-grid">
              <article className="admin-event-kpi">
                <small className="admin-muted">Photos</small>
                <strong>{event.photoCount ?? 0}</strong>
              </article>
              <article className="admin-event-kpi">
                <small className="admin-muted">Comments</small>
                <strong>{comments.length}</strong>
              </article>
              <article className="admin-event-kpi">
                <small className="admin-muted">Created</small>
                <strong>{formatDate(event.createdAt)}</strong>
              </article>
              <article className="admin-event-kpi">
                <small className="admin-muted">Theme</small>
                <strong>{event.themeKey ?? 'MINIMAL'}</strong>
              </article>
            </div>
            <div className="admin-link-box stack" style={{ gap: 6 }}>
              <small className="admin-muted">Public URL</small>
              <code>{event.link}</code>
            </div>
          </div>
          <article className="admin-event-preview-tile" style={previewCoverStyle}>
            <small>Theme Preview</small>
            <span>{event.themeKey ?? 'MINIMAL'}</span>
          </article>
        </div>
      </section>

      <div className="admin-event-detail-grid">
        <section className="card stack admin-event-panel">
          <h3 className="admin-section-title">Controls</h3>
          <div className="stack admin-panel-list">
            <div className="admin-panel-row">
              <span className="admin-muted">Expires on</span>
              <strong>{formatDate(event.expiresAt)}</strong>
            </div>
            <div className="admin-panel-row">
              <span className="admin-muted">Status</span>
              <strong>{event.status}</strong>
            </div>
          </div>
          <div className="row">
            <button className="button secondary" onClick={() => setShowExpiry(true)} type="button">
              Extend expiry
            </button>
          </div>
          <h3 className="admin-section-title">Bulk Actions</h3>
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
            <button className="button danger" type="button">
              Archive event
            </button>
          </div>
          {exportCount !== null ? <p className="admin-muted">Export includes {exportCount} files.</p> : null}
        </section>

        <div className="stack admin-event-content">
          <section className="card stack admin-event-panel">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 className="admin-section-title">Guest Comments</h3>
              <span className="admin-muted">{comments.length} total</span>
            </div>
            {comments.length ? (
              <div className="admin-comment-list">
                {comments.map((comment) => (
                  <article className="admin-comment-item stack" key={comment.id} style={{ gap: 6 }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <strong>{comment.authorName}</strong>
                      <small className="admin-muted">{formatDateTime(comment.createdAt)}</small>
                    </div>
                    <p style={{ margin: 0 }}>{comment.message}</p>
                    <small className="admin-muted">Device: {comment.deviceId}</small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-comments-empty admin-comments-empty-premium">
                <div className="admin-comments-empty-icon" aria-hidden="true">
                  C
                </div>
                <p className="admin-muted" style={{ margin: 0 }}>
                  No guest comments yet. Comments submitted from the public event page will appear here.
                </p>
              </div>
            )}
          </section>

          <section className="card stack admin-event-panel">
            <h3 className="admin-section-title">Gallery Manager</h3>
            <p className="admin-muted" style={{ margin: 0 }}>
              Moderation queue, bulk actions, and smart filtering can be expanded here next.
            </p>
          </section>
        </div>
      </div>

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
