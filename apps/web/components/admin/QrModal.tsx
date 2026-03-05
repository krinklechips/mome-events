'use client';

export function QrModal({
  open,
  qr,
  onClose
}: {
  open: boolean;
  qr: { url: string; pngBase64: string } | undefined;
  onClose: () => void;
}) {
  if (!open || !qr) {
    return null;
  }

  return (
    <div className="card stack">
      <h3>Event QR</h3>
      <p className="muted">{qr.url}</p>
      <img alt="QR" src={`data:image/png;base64,${qr.pngBase64}`} style={{ width: 220 }} />
      <button className="button secondary" onClick={onClose} type="button">
        Close
      </button>
    </div>
  );
}
