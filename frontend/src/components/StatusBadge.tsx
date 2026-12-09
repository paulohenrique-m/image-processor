import type { JobStatus } from '../types';

const LABELS: Record<JobStatus, string> = {
  pending: 'Pendente',
  processing: 'Processando',
  completed: 'Concluído',
  failed: 'Falhou',
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`status status--${status}`}>
      <span className="dot" aria-hidden="true" />
      {LABELS[status] ?? status}
    </span>
  );
}
