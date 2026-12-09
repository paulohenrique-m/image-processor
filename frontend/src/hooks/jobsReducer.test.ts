import { describe, expect, it } from 'vitest';
import type { Job } from '../types';
import { jobsReducer } from './jobsReducer';

const job: Job = {
  id: 'a',
  filename: 'foto.png',
  status: 'pending',
  progress: 0,
  timestamp: '2026-01-01T10:00:00.000Z',
  metadata: { fileSize: 2048 },
};

describe('jobsReducer', () => {
  it('keeps filename and drops the base64 image on status updates', () => {
    const state = jobsReducer([job], {
      type: 'updated',
      update: {
        jobId: 'a',
        status: 'completed',
        progress: 100,
        timestamp: '2026-01-01T10:00:02.000Z',
        metadata: { processedSize: 1024, compressionRatio: '50.0%', processedImage: 'AAAA' },
      },
    });

    expect(state).toHaveLength(1);
    expect(state[0].filename).toBe('foto.png');
    expect(state[0].status).toBe('completed');
    expect(state[0].timestamp).toBe(job.timestamp);
    expect(state[0].metadata).toEqual({
      fileSize: 2048,
      processedSize: 1024,
      compressionRatio: '50.0%',
    });
  });

  it('fills in the filename when the upload response arrives after the socket event', () => {
    const afterSocket = jobsReducer([], {
      type: 'updated',
      update: { jobId: 'a', status: 'completed', progress: 100, timestamp: job.timestamp },
    });
    const state = jobsReducer(afterSocket, { type: 'added', job });

    expect(state).toHaveLength(1);
    expect(state[0].filename).toBe('foto.png');
    expect(state[0].status).toBe('completed');
  });

  it('prepends new jobs and removes by id', () => {
    const other = { ...job, id: 'b' };
    const added = jobsReducer([job], { type: 'added', job: other });
    expect(added.map((j) => j.id)).toEqual(['b', 'a']);
    expect(jobsReducer(added, { type: 'removed', id: 'a' }).map((j) => j.id)).toEqual(['b']);
  });
});
