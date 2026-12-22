const TOKEN_KEY = 'repdesk_access_token';
const TENANT_KEY = 'repdesk_tenant_id';

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),

  getTenant: (): string | null => {
    const stored = localStorage.getItem(TENANT_KEY);
    if (stored) return stored;

    // Fallback: extrai "testetech" de "testetech.localhost" se estiver acessando por subdomínio
    const { hostname } = window.location;
    if (hostname.endsWith('.localhost')) {
      const subdomain = hostname.replace('.localhost', '');
      if (subdomain && subdomain !== 'www') {
        return subdomain;
      }
    }

    return null;
  },

  setTenant: (tenantId: string): void => localStorage.setItem(TENANT_KEY, tenantId),

  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TENANT_KEY);
  },
};