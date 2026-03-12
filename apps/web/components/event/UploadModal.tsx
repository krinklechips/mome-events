'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { DragEvent } from 'react';

import { completeUpload, initUpload } from '../../lib/api/public';

type UploadItem = {
  name: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  message?: string;
};

const ACCEPT_TYPES = ['image/jpg', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'];
const MAX_SIZE_BYTES = 20 * 1024 * 1024;
const MAX_SIMULTANEOUS = 10;

export function UploadModal({
  open,
  slug,
  onUploaded,
  disabled,
  onClose
}: {
  open: boolean;
  slug: string;
  onUploaded: () => Promise<void>;
  disabled: boolean;
  onClose: () => void;
}) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [status, setStatus] = useState('');
  const [closingSoon, setClosingSoon] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeCount = useMemo(() => items.filter((item) => item.status === 'uploading').length, [items]);
  const hasErrors = useMemo(() => items.some((item) => item.status === 'error'), [items]);

  useEffect(() => {
    if (!open) {
      setItems([]);
      setStatus('');
      setClosingSoon(false);
    }
  }, [open]);

  function updateItem(name: string, patch: Partial<UploadItem>) {
    setItems((previous) => previous.map((item) => (item.name === name ? { ...item, ...patch } : item)));
  }

  async function processFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).slice(0, MAX_SIMULTANEOUS);
    if (Array.from(fileList).length > MAX_SIMULTANEOUS) {
      setStatus(`Only first ${MAX_SIMULTANEOUS} files will be uploaded.`);
    }

    setItems(files.map((file) => ({ name: file.name, progress: 0, status: 'pending' })));

    await Promise.all(
      files.map(async (file) => {
        if (!ACCEPT_TYPES.includes((file.type || '').toLowerCase())) {
          updateItem(file.name, { status: 'error', message: 'Unsupported type', progress: 0 });
          return;
        }

        if (file.size > MAX_SIZE_BYTES) {
          updateItem(file.name, { status: 'error', message: 'File exceeds 20MB', progress: 0 });
          return;
        }

        updateItem(file.name, { status: 'uploading', progress: 20 });

        try {
          const init = await initUpload(slug, {
            filename: file.name,
            contentType: file.type || 'image/jpeg',
            sizeBytes: file.size
          });

          updateItem(file.name, { progress: 70 });
          await completeUpload(slug, { objectKey: init.objectKey, sizeBytes: file.size });
          updateItem(file.name, { status: 'done', progress: 100 });
        } catch (error) {
          updateItem(file.name, {
            status: 'error',
            progress: 0,
            message: error instanceof Error ? error.message : 'Upload failed'
          });
        }
      })
    );

    await onUploaded();
    setStatus('Your photos are in.');
    setClosingSoon(true);
    window.setTimeout(() => onClose(), 900);
  }

  return (
    <div className={`upload-modal-backdrop ${open ? 'open' : ''}`} onClick={onClose}>
      <section className="upload-modal-panel card stack" onClick={(event) => event.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="stack" style={{ gap: 4 }}>
            <h3 style={{ margin: 0 }}>Add your photos</h3>
            <p className="muted" style={{ margin: 0 }}>
              Share moments instantly with everyone in the gallery.
            </p>
          </div>
          <button className="button secondary" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <button
          className="upload-dropzone"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={async (event: DragEvent<HTMLButtonElement>) => {
            event.preventDefault();
            if (!event.dataTransfer.files?.length) return;
            await processFiles(event.dataTransfer.files);
          }}
          type="button"
        >
          Drag photos here or tap to browse
        </button>

        <button className="button" disabled={disabled} onClick={() => inputRef.current?.click()} type="button">
          Browse files
        </button>

        <div className="stack">
          {items.map((item) => (
            <div className="stack upload-progress-row" key={item.name}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span>{item.name}</span>
                <span className="muted">
                  {item.status} ({item.progress}%)
                </span>
              </div>
              <div className="upload-progress-track">
                <div className="upload-progress-fill" style={{ width: `${item.progress}%` }} />
              </div>
              {item.message ? (
                <small className="muted" style={{ marginTop: -2 }}>
                  {item.message}
                </small>
              ) : null}
            </div>
          ))}
        </div>

        <p className="muted" style={{ margin: 0 }}>
          {status || (activeCount > 0 ? `${activeCount} file${activeCount === 1 ? '' : 's'} uploading...` : 'Ready to upload up to 10 photos.')}
        </p>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Max 20MB per photo. JPG, JPEG, PNG, HEIC. Up to 10 files.
        </p>
        {hasErrors ? (
          <p className="muted" style={{ margin: 0 }}>
            Some files could not be uploaded. You can try again.
          </p>
        ) : null}
        {closingSoon ? <p style={{ margin: 0 }}>Upload complete. Closing…</p> : null}

        <input
          accept=".jpg,.jpeg,.png,.heic,image/jpg,image/jpeg,image/png,image/heic,image/heif"
          capture="environment"
          disabled={disabled}
          multiple
          onChange={async (event: ChangeEvent<HTMLInputElement>) => {
            if (!event.target.files?.length) return;
            await processFiles(event.target.files);
          }}
          ref={inputRef}
          style={{ display: 'none' }}
          type="file"
        />
      </section>
    </div>
  );
}
