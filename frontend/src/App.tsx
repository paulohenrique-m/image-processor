import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { JobTable } from './components/JobTable';
import { MetricsBar } from './components/MetricsBar';
import { UploadPanel } from './components/UploadPanel';
import { useJobs } from './hooks/useJobs';
import { useMetrics } from './hooks/useMetrics';

export function App() {
  const [error, setError] = useState<string | null>(null);
  const handleError = useCallback((message: string) => setError(message), []);
  const { jobs, upload, remove } = useJobs(handleError);
  const metrics = useMetrics();

  return (
    <div className="layout">
      <Header />
      {error && (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button type="button" className="button button--ghost" onClick={() => setError(null)}>
            Fechar
          </button>
        </div>
      )}
      <MetricsBar metrics={metrics} />
      <UploadPanel onUpload={upload} />
      <JobTable jobs={jobs} onDelete={remove} />
    </div>
  );
}
