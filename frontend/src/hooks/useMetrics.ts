import { useEffect, useState } from 'react';
import { getMetrics } from '../lib/api';
import { socket } from '../lib/socket';
import type { Metrics } from '../types';

export function useMetrics(): Metrics | null {
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    const load = () => {
      getMetrics()
        .then(setMetrics)
        .catch(() => undefined);
    };
    const onUpdate = (update: Partial<Metrics>) =>
      setMetrics((current) => (current ? { ...current, ...update } : (update as Metrics)));

    load();
    socket.on('metrics_update', onUpdate);
    socket.io.on('reconnect', load);
    return () => {
      socket.off('metrics_update', onUpdate);
      socket.io.off('reconnect', load);
    };
  }, []);

  return metrics;
}
