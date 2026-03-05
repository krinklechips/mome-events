'use client';

import { useState } from 'react';

export function ExpiryModal({
  open,
  onClose,
  onSave
}: {
  open: boolean;
  onClose: () => void;
  onSave: (expiresAt: string) => Promise<void>;
}) {
  const [expiresAt, setExpiresAt] = useState('');

  if (!open) {
    return null;
  }

  return (
    <div className="card stack">
      <h3>Extend Expiry</h3>
      <input className="input" onChange={(e) => setExpiresAt(e.target.value)} type="date" value={expiresAt} />
      <div className="row">
        <button className="button" onClick={() => onSave(expiresAt)} type="button">
          Save
        </button>
        <button className="button secondary" onClick={onClose} type="button">
          Cancel
        </button>
      </div>
    </div>
  );
}
