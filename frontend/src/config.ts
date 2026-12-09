export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
export const WS_URL: string = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
