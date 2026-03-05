'use client';

import { useMemo, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import type { ChangeEvent } from 'react';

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

export function UploadSection({
  slug,
  disabled,
  onUploaded
}: {
  slug: string;
  disabled: boolean;
  onUploaded: () => Promise<void>;
}) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [status, setStatus] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeCount = useMemo(() => items.filter((item) => item.status === 'uploading').length, [items]);

  function updateItem(name: string, patch: Partial<UploadItem>) {
    setItems((prev) => prev.map((item) => (item.name === name ? { ...item, ...patch } : item)));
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

          await completeUpload(slug, {
            objectKey: init.objectKey,
            sizeBytes: file.size
          });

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
  }

  async function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.files?.length) return;
    await processFiles(event.target.files);
  }

  async function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.dataTransfer.files?.length) return;
    await processFiles(event.dataTransfer.files);
  }

  return (
    <section className="card stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>UploadSection</h3>
        <button className="button" disabled={disabled} onClick={() => inputRef.current?.click()} type="button">
          UploadButton
        </button>
      </div>

      <div
        className="card muted"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        style={{ borderStyle: 'dashed', textAlign: 'center' }}
      >
        UploadDropZone: drag and drop files here
      </div>

      <input
        accept=".jpg,.jpeg,.png,.heic,image/jpg,image/jpeg,image/png,image/heic,image/heif"
        capture="environment"
        className="input"
        disabled={disabled}
        multiple
        onChange={onInputChange}
        ref={inputRef}
        type="file"
      />

      <div className="stack">
        <h4 style={{ margin: 0 }}>UploadProgressList</h4>
        {items.map((item) => (
          <div className="row" key={item.name} style={{ justifyContent: 'space-between' }}>
            <span>{item.name}</span>
            <span className="muted">
              {item.status} ({item.progress}%) {item.message ? `- ${item.message}` : ''}
            </span>
          </div>
        ))}
      </div>

      <p className="muted" style={{ margin: 0 }}>
        UploadStatusMessages: {status || `Active uploads: ${activeCount}`}
      </p>
      <p className="muted" style={{ margin: 0 }}>
        Constraints: max 20MB, jpg/jpeg/png/heic, max simultaneous 10.
      </p>
    </section>
  );
}
