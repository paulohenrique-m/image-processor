import { formatDuration } from '../lib/format';
import type { Metrics } from '../types';

interface Props {
  metrics: Metrics | null;
}

export function MetricsBar({ metrics }: Props) {
  const items = [
    { label: 'Na fila', value: metrics?.queueSize },
    { label: 'Processados hoje', value: metrics?.processedToday },
    { label: 'Tempo médio', value: metrics && formatDuration(metrics.averageProcessingTime) },
    { label: 'Erros', value: metrics?.totalErrors },
  ];

  return (
    <section className="metrics" aria-label="Métricas">
      {items.map((item) => (
        <div key={item.label} className="metric">
          <span className="metric__label">{item.label}</span>
          <span className="metric__value">{item.value ?? '—'}</span>
        </div>
      ))}
    </section>
  );
}
