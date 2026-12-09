import { useRef, useState, type DragEvent } from 'react';
import { ACCEPTED_TYPES, MAX_FILE_SIZE } from '../config';
import { formatBytes } from '../lib/format';

interface Props {
  onUpload: (file: File, onProgress: (fraction: number) => void) => Promise<void>;
}

interface UploadItem {
  key: number;
  name: string;
  size: number;
  progress: number;
  error?: string;
}

function validate(file: File): string | undefined {
  if (!ACCEPTED_TYPES.includes(file.type))
    return 'Formato não suportado. Use JPEG, PNG, GIF ou WebP.';
  if (file.size > MAX_FILE_SIZE) return 'Arquivo maior que 10 MB.';
  return undefined;
}

let nextKey = 0;

export function UploadPanel({ onUpload }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState<UploadItem[]>([]);

  const patch = (key: number, changes: Partial<UploadItem>) =>
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...changes } : item)),
    );

  const dismiss = (key: number) =>
    setItems((current) => current.filter((item) => item.key !== key));

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const key = nextKey++;
      const error = validate(file);
      setItems((current) => [
        ...current,
        { key, name: file.name, size: file.size, progress: 0, error },
      ]);
      if (error) continue;
      onUpload(file, (progress) => patch(key, { progress }))
        .then(() => dismiss(key))
        .catch((err: Error) => patch(key, { error: err.message }));
    }
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <section className="panel">
      <div
        className={`dropzone ${dragging ? 'dropzone--active' : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <p className="dropzone__text">Arraste imagens para cá ou</p>
        <button
          type="button"
          className="button button--primary"
          onClick={() => inputRef.current?.click()}
        >
          Selecionar arquivos
        </button>
        <p className="dropzone__hint">JPEG, PNG, GIF ou WebP, até 10 MB cada</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple
          hidden
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {items.length > 0 && (
        <ul className="uploads">
          {items.map((item) => (
            <li key={item.key} className={`upload ${item.error ? 'upload--error' : ''}`}>
              <div className="upload__info">
                <span className="upload__name">{item.name}</span>
                <span className="upload__meta">
                  {item.error ?? `${formatBytes(item.size)} · ${Math.round(item.progress * 100)}%`}
                </span>
              </div>
              {item.error ? (
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => dismiss(item.key)}
                >
                  Remover
                </button>
              ) : (
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuenow={Math.round(item.progress * 100)}
                >
                  <div className="progress__bar" style={{ width: `${item.progress * 100}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
