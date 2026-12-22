import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { http } from '../api/http';
import './AppShell.css';

interface AppShellProps {
  children: ReactNode;
}

type TenantStatus = 'checking' | 'valid' | 'invalid';

const mainNavItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/service-orders', label: 'Ordens de serviço' },
  { to: '/customers', label: 'Clientes' },
  { to: '/internal-services', label: 'Serviços internos' },
];

const managementNavItems = [
  { to: '/finance', label: 'Financeiro' },
  { to: '/reports', label: 'Relatórios' },
];

function extractSubdomainTenant(): string | null {
  const { hostname } = window.location;
  if (hostname.endsWith('.localhost')) {
    const slug = hostname.split('.')[0]?.toLowerCase();
    return slug && slug !== 'localhost' ? slug : null;
  }
  const parts = hostname.toLowerCase().split('.');
  if (parts.length >= 3 && parts[0] && parts[0] !== 'www') {
    return parts[0];
  }
  return null;
}

export function AppShell({ children }: AppShellProps) {
  const tenantSlug = extractSubdomainTenant();
  const [tenantStatus, setTenantStatus] = useState<TenantStatus>(
    tenantSlug ? 'checking' : 'invalid',
  );
  const [tenantDisplayName, setTenantDisplayName] = useState<string>(
    tenantSlug ?? 'sem tenant',
  );

  useEffect(() => {
    let active = true;

    if (!tenantSlug) {
      setTenantStatus('invalid');
      setTenantDisplayName('sem tenant');
      return;
    }

    setTenantStatus('checking');
    setTenantDisplayName(tenantSlug);

    http
      .get('/service-orders/all', { params: { page: 0, size: 1 } })
      .then(() => {
        if (!active) return;
        setTenantDisplayName(tenantSlug);
        setTenantStatus('valid');
      })
      .catch((err) => {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 400 || status === 403 || status === 404) {
          setTenantStatus('invalid');
          return;
        }
        // Em erro de rede/CORS ou 500 temporário, não trava o shell inteiro
        setTenantDisplayName(tenantSlug);
        setTenantStatus('valid');
      });

    return () => {
      active = false;
    };
  }, [tenantSlug]);

  const avatarText = (tenantSlug ?? 'RD').slice(0, 2).toUpperCase();

  return (
    <div className="rd-shell">
      <header className="rd-topbar">
        <div className="rd-brand">
          <span className="rd-brand-badge">RD</span>
          <span className="rd-brand-name">
            Rep<span>Desk</span>
          </span>
          <span
            className={`rd-tenant-chip ${
              tenantStatus === 'invalid' ? 'is-invalid' : ''
            }`}
          >
            {tenantStatus === 'checking' ? `${tenantSlug}...` : tenantDisplayName}
          </span>
        </div>

        <div className="rd-topbar-actions">
          <button type="button" aria-label="Notificações" className="rd-icon-btn">
            🔔
          </button>
          <div className="rd-avatar" title={`Tenant: ${tenantDisplayName}`}>
            {avatarText}
          </div>
        </div>
      </header>

      <div className="rd-body">
        <aside className="rd-sidebar">
          <div>
            <div className="rd-nav-group">
              <p className="rd-nav-title">Menu principal</p>
              <nav className="rd-nav-list">
                {mainNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `rd-nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="rd-nav-group">
              <p className="rd-nav-title">Gestão</p>
              <nav className="rd-nav-list">
                {managementNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `rd-nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>

          <div className="rd-sidebar-footer">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `rd-nav-link ${isActive ? 'is-active' : ''}`
              }
            >
              Configurações
            </NavLink>
            <p className="rd-version">RepDesk v1.0</p>
          </div>
        </aside>

        <main className="rd-main">
          {tenantStatus === 'invalid' ? (
            <section className="rd-tenant-guard">
              <h1>Tenant não encontrado</h1>
              <p>
                O subdomínio <strong>{tenantSlug ?? 'atual'}</strong> não está
                cadastrado no banco. Acesse por um subdomínio de loja válido.
              </p>
            </section>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}