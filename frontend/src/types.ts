export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Dimensions {
  width: number;
  height: number;
}

export interface JobMetadata {
  originalName?: string;
  fileSize?: number;
  originalSize?: number;
  processedSize?: number;
  compressionRatio?: string;
  dimensions?: Dimensions;
  processTime?: number;
  error?: string;
}

export interface Job {
  id: string;
  filename: string;
  status: JobStatus;
  progress: number;
  timestamp: string;
  metadata: JobMetadata;
}

export interface StatusUpdate {
  jobId: string;
  status: JobStatus;
  progress: number;
  timestamp: string;
  metadata?: JobMetadata & { processedImage?: string };
}

export interface Metrics {
  queueSize: number;
  activeWorkers: number;
  processedToday: number;
  averageProcessingTime: number;
  totalProcessed: number;
  totalErrors: number;
}
