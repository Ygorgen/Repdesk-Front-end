const TOKEN_KEY = 'repdesk_access_token';
const TENANT_KEY = 'repdesk_tenant_id';

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),

  getTenant: (): string | null => {
    const stored = localStorage.getItem(TENANT_KEY);
    if (stored) return stored;

    const configuredTenant = import.meta.env.VITE_TENANT_ID?.trim();
    if (configuredTenant) return configuredTenant;

    const { hostname } = window.location;
    if (hostname.endsWith('.localhost')) {
      const subdomain = hostname.split('.')[0];
      if (subdomain && subdomain !== 'www') {
        return subdomain;
      }
    }

    const parts = hostname.toLowerCase().split('.');
    if (parts.length >= 3 && parts[0] && parts[0] !== 'www') {
      return parts[0];
    }

    return null;
  },

  setTenant: (tenantId: string): void => localStorage.setItem(TENANT_KEY, tenantId),

  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TENANT_KEY);
  },
};