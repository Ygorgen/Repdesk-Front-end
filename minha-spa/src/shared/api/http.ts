import axios from 'axios';
import { tokenStorage } from '../tokenStorage';

function resolveApiBaseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim();
  if (configuredUrl) return configuredUrl.replace(/\/$/, '');

  const { protocol, hostname } = window.location; // ex.: http: e kingcell.localhost
  const apiPort = import.meta.env.VITE_API_PORT || '8080';
  return `${protocol}//${hostname}:${apiPort}/api/v1`;
}

export const http = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const tenant = tokenStorage.getTenant();

  if (tenant) {
    config.headers['X-Tenant-ID'] = tenant;
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      typeof error === 'object' &&
      error !== null &&
      'response' in error &&
      typeof error.response === 'object' &&
      error.response !== null &&
      'status' in error.response &&
      error.response.status === 401
    ) {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  },
);