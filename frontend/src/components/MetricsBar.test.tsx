import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricsBar } from './MetricsBar';

describe('MetricsBar', () => {
  it('shows placeholders before metrics load', () => {
    render(<MetricsBar metrics={null} />);
    expect(screen.getAllByText('—')).toHaveLength(4);
  });

  it('renders metric values', () => {
    render(
      <MetricsBar
        metrics={{
          queueSize: 3,
          activeWorkers: 2,
          processedToday: 12,
          averageProcessingTime: 1500,
          totalProcessed: 12,
          totalErrors: 1,
        }}
      />,
    );
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('1.5 s')).toBeInTheDocument();
  });
});
