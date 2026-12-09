import { API_URL } from '../config';
import type { Job, Metrics } from '../types';

export class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor.');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(body.message || body.error || `Erro ${response.status}`);
  }
  return body as T;
}

export async function listJobs(): Promise<Job[]> {
  const body = await request<{ jobs?: Job[] }>('/jobs?limit=50');
  return Array.isArray(body.jobs) ? body.jobs : [];
}

export async function deleteJob(id: string): Promise<void> {
  await request(`/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getMetrics(): Promise<Metrics> {
  const body = await request<{ metrics: Metrics }>('/metrics');
  return body.metrics;
}

export function downloadUrl(id: string): string {
  return `${API_URL}/images/${encodeURIComponent(id)}/download`;
}

interface UploadResponse {
  jobId: string;
  job: Pick<Job, 'id' | 'filename' | 'status' | 'progress' | 'timestamp'>;
}

export function uploadImage(
  file: File,
  onProgress: (fraction: number) => void,
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append('image', file);

    xhr.open('POST', `${API_URL}/images/upload`);
    xhr.responseType = 'json';
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      const body = xhr.response ?? {};
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as UploadResponse);
      } else {
        reject(new ApiError(body.message || body.error || `Erro ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new ApiError('Não foi possível conectar ao servidor.'));
    xhr.send(form);
  });
}
