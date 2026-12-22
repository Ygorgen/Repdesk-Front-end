import axios from 'axios';

function resolveApiBaseUrl(): string {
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
  const hostname = window.location.hostname;
  const tenant = hostname.endsWith('.localhost')
    ? hostname.split('.')[0]
    : null;

  if (tenant && tenant !== 'localhost') {
    config.headers['X-Tenant-ID'] = tenant;
  }

  return config;
});