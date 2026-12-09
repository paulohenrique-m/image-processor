import { useState } from 'react';
import { downloadUrl } from '../lib/api';
import { formatBytes, formatTime } from '../lib/format';
import type { Job } from '../types';
import { StatusBadge } from './StatusBadge';

interface Props {
  jobs: Job[];
  onDelete: (id: string) => Promise<void>;
}

function sizeCell(job: Job): string {
  const original = job.metadata.originalSize ?? job.metadata.fileSize;
  if (job.status !== 'completed') return formatBytes(original);
  return `${formatBytes(original)} → ${formatBytes(job.metadata.processedSize)}`;
}

export function JobTable({ jobs, onDelete }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <section className="panel">
      <div className="panel__header">
        <h2 className="panel__title">Processamentos</h2>
        <span className="panel__count">{jobs.length}</span>
      </div>

      {jobs.length === 0 ? (
        <p className="empty">Nenhuma imagem enviada ainda.</p>
      ) : (
        <table className="jobs">
          <thead>
            <tr>
              <th>Arquivo</th>
              <th>Status</th>
              <th>Tamanho</th>
              <th>Redução</th>
              <th>Dimensões</th>
              <th>Enviado</th>
              <th aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const { dimensions, compressionRatio, error } = job.metadata;
              return (
                <tr key={job.id}>
                  <td data-label="Arquivo">
                    <span className="jobs__name" title={job.filename}>
                      {job.filename || job.id}
                    </span>
                    {job.status === 'failed' && error && (
                      <span className="jobs__error">{error}</span>
                    )}
                  </td>
                  <td data-label="Status">
                    <StatusBadge status={job.status} />
                  </td>
                  <td data-label="Tamanho" className="num">
                    {sizeCell(job)}
                  </td>
                  <td data-label="Redução" className="num">
                    {compressionRatio ?? '—'}
                  </td>
                  <td data-label="Dimensões" className="num">
                    {dimensions ? `${dimensions.width} × ${dimensions.height}` : '—'}
                  </td>
                  <td data-label="Enviado" className="num">
                    {formatTime(job.timestamp)}
                  </td>
                  <td className="jobs__actions">
                    {job.status === 'completed' && (
                      <a className="button button--secondary" href={downloadUrl(job.id)} download>
                        Baixar
                      </a>
                    )}
                    {confirming === job.id ? (
                      <>
                        <button
                          type="button"
                          className="button button--danger"
                          onClick={() => {
                            setConfirming(null);
                            void onDelete(job.id);
                          }}
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          className="button button--ghost"
                          onClick={() => setConfirming(null)}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="button button--ghost"
                        disabled={job.status === 'processing'}
                        onClick={() => setConfirming(job.id)}
                      >
                        Excluir
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
