import { useCallback, useEffect, useReducer } from 'react';
import * as api from '../lib/api';
import { socket } from '../lib/socket';
import type { StatusUpdate } from '../types';
import { jobsReducer } from './jobsReducer';

export function useJobs(onError: (message: string) => void) {
  const [jobs, dispatch] = useReducer(jobsReducer, []);

  const reload = useCallback(async () => {
    try {
      dispatch({ type: 'loaded', jobs: await api.listJobs() });
    } catch (error) {
      onError((error as Error).message);
    }
  }, [onError]);

  useEffect(() => {
    void reload();
    const onUpdate = (update: StatusUpdate) => dispatch({ type: 'updated', update });
    const onReconnect = () => void reload();
    socket.on('job_status_update', onUpdate);
    socket.io.on('reconnect', onReconnect);
    return () => {
      socket.off('job_status_update', onUpdate);
      socket.io.off('reconnect', onReconnect);
    };
  }, [reload]);

  const upload = useCallback(async (file: File, onProgress: (fraction: number) => void) => {
    const { job } = await api.uploadImage(file, onProgress);
    dispatch({
      type: 'added',
      job: { ...job, filename: job.filename || file.name, metadata: { fileSize: file.size } },
    });
  }, []);

  const remove = useCallback(
    async (id: string) => {
      try {
        await api.deleteJob(id);
        dispatch({ type: 'removed', id });
      } catch (error) {
        onError((error as Error).message);
      }
    },
    [onError],
  );

  return { jobs, upload, remove };
}
