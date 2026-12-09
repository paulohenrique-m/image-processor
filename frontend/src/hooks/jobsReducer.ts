import type { Job, StatusUpdate } from '../types';

export type JobsAction =
  | { type: 'loaded'; jobs: Job[] }
  | { type: 'added'; job: Job }
  | { type: 'updated'; update: StatusUpdate }
  | { type: 'removed'; id: string };

function upsert(jobs: Job[], id: string, patch: (current: Job | undefined) => Job): Job[] {
  const index = jobs.findIndex((job) => job.id === id);
  if (index === -1) return [patch(undefined), ...jobs];
  const next = jobs.slice();
  next[index] = patch(jobs[index]);
  return next;
}

export function jobsReducer(state: Job[], action: JobsAction): Job[] {
  switch (action.type) {
    case 'loaded':
      return action.jobs;
    case 'added':
      return upsert(state, action.job.id, (current) => ({
        ...action.job,
        ...current,
        filename: action.job.filename,
      }));
    case 'updated': {
      const { jobId, status, progress, timestamp, metadata } = action.update;
      const { processedImage, ...rest } = metadata ?? {};
      return upsert(state, jobId, (current) => ({
        id: jobId,
        filename: current?.filename ?? '',
        timestamp: current?.timestamp ?? timestamp,
        status,
        progress,
        metadata: { ...current?.metadata, ...rest },
      }));
    }
    case 'removed':
      return state.filter((job) => job.id !== action.id);
  }
}
