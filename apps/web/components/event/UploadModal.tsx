'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';

import { completeUpload, initUpload } from '../../lib/api/public';

export function UploadModal({
  slug,
  onUploaded,
  disabled
}: {
  slug: string;
  onUploaded: () => Promise<void>;
  disabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function onSelectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setMessage('Preparing upload...');

    try {
      const init = await initUpload(slug, {
        filename: file.name,
        contentType: file.type || 'image/jpeg',
        sizeBytes: file.size
      });

      // MVP local flow: complete API step directly after init.
      await completeUpload(slug, {
        objectKey: init.objectKey,
        sizeBytes: file.size
      });

      await onUploaded();
      setMessage('Uploaded. Refreshing gallery...');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card stack">
      <label htmlFor="upload-input">Upload photos</label>
      <input
        id="upload-input"
        className="input"
        disabled={disabled || busy}
        onChange={onSelectFile}
        type="file"
      />
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}
