import { NavLink, Outlet } from 'react-router-dom';
import { useAuth, type Role } from '../../features/auth';
import './AppShell.css';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  roles?: Role[];
}

const mainNavItems: NavItem[] = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/service-orders', label: 'Ordens de serviço' },
  { to: '/customers', label: 'Clientes' },
  {
    to: '/internal-services',
    label: 'Serviços internos',
    roles: ['ADMIN', 'ATTENDANT'],
  },
];

const managementNavItems: NavItem[] = [
  { to: '/finance', label: 'Financeiro', roles: ['ADMIN', 'ATTENDANT'] },
  { to: '/reports', label: 'Relatórios', roles: ['ADMIN', 'ATTENDANT'] },
  { to: '/users', label: 'Usuários', roles: ['ADMIN'] },
];

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrador',
  ATTENDANT: 'Balconista',
  TECHNICIAN: 'Técnico',
};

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

export function AppShell() {
  const { user, hasRole, logout } = useAuth();
  const tenantSlug = extractSubdomainTenant();
  const tenantDisplayName = user?.tenantName || tenantSlug || 'sem tenant';

  const avatarText =
    user?.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase() || (tenantSlug ?? 'RD').slice(0, 2).toUpperCase();
  const roleSummary = user?.roles.map((role) => ROLE_LABELS[role]).join(', ');

  return (
    <div className="rd-shell">
      <header className="rd-topbar">
        <div className="rd-brand">
          <span className="rd-brand-badge">RD</span>
          <span className="rd-brand-name">
            Rep<span>Desk</span>
          </span>
          <span
            className="rd-tenant-chip"
          >
            {tenantDisplayName}
          </span>
        </div>

        <div className="rd-topbar-actions">
          <button type="button" aria-label="Notificações" className="rd-icon-btn">
            🔔
          </button>
          <div className="rd-account-info">
            <span className="rd-account-name">{user?.name}</span>
            <span className="rd-account-role">{roleSummary}</span>
          </div>
          <div
            className="rd-avatar"
            title={`${user?.name ?? 'Usuário'} • ${tenantDisplayName}`}
            aria-label={`Conta de ${user?.name ?? 'usuário'}`}
          >
            {avatarText}
          </div>
          <button type="button" onClick={logout} className="rd-logout-btn">
            Sair
          </button>
        </div>
      </header>

      <div className="rd-body">
        <aside className="rd-sidebar">
          <div>
            <div className="rd-nav-group">
              <p className="rd-nav-title">Menu principal</p>
              <nav className="rd-nav-list">
                {mainNavItems
                  .filter((item) => !item.roles || item.roles.some(hasRole))
                  .map((item) => (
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
                {managementNavItems
                  .filter((item) => !item.roles || item.roles.some(hasRole))
                  .map((item) => (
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
          <Outlet />
        </main>
      </div>
    </div>
  );
}