import axios from 'axios';
import { getCookie } from './cookie';

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'contract'
  | 'server'
  | 'unavailable';
export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}
export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
      return new ApiError(
        'timeout',
        'The request took too long. Please try again.',
      );
    const status = error.response?.status;
    if (status === 401)
      return new ApiError(
        'unauthorized',
        'Please sign in to continue.',
        status,
      );
    if (status === 403)
      return new ApiError(
        'forbidden',
        'You do not have access to this action.',
        status,
      );
    if (status === 404)
      return new ApiError(
        'not-found',
        'The requested resource was not found.',
        status,
      );
    if (!error.response)
      return new ApiError(
        'network',
        'Unable to connect. Check your connection and try again.',
      );
    return new ApiError(
      'server',
      'The service could not complete the request. Please try again.',
      status,
    );
  }
  return new ApiError('server', 'Something went wrong. Please try again.');
}
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002',
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});
api.interceptors.request.use((config) => {
  const token = getCookie('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) =>
    Promise.reject(axios.isCancel(error) ? error : normalizeError(error)),
);
export default api;
