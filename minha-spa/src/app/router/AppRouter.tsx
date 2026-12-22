import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../../shared/ui/AppShell';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { ServiceOrdersPage } from '../../features/service-orders/pages/ServiceOrdersPage';
import { LoginForm } from '../../features/auth/components/LoginForm';
import { UsersPage } from '../../features/users/pages/UsersPage';
import { ProtectedRoute } from './ProtectedRoute';
import './AppRouter.css';

function SectionPlaceholder({ title }: { title: string }) {
  return (
    <section className="rd-placeholder">
      <span className="rd-placeholder-mark" aria-hidden="true">
        RD
      </span>
      <p className="rd-placeholder-eyebrow">Módulo em preparação</p>
      <h1>{title}</h1>
      <p className="rd-placeholder-copy">
        Este espaço está sendo preparado para a próxima etapa do RepDesk.
      </p>
      <span className="rd-placeholder-status">
        <span aria-hidden="true" />
        Em desenvolvimento
      </span>
    </section>
  );
}

function ForbiddenPage() {
  return (
    <section className="rd-placeholder">
      <p className="rd-placeholder-eyebrow">Permissão necessária</p>
      <h1>Acesso não autorizado</h1>
      <p className="rd-placeholder-copy">
        Seu perfil não tem permissão para acessar esta área.
      </p>
    </section>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/service-orders" element={<ServiceOrdersPage />} />
            <Route
              path="/customers"
              element={<SectionPlaceholder title="Clientes" />}
            />
            <Route element={<ProtectedRoute requiredRoles={['ADMIN', 'ATTENDANT']} />}>
              <Route
                path="/internal-services"
                element={<SectionPlaceholder title="Serviços internos" />}
              />
              <Route
                path="/finance"
                element={<SectionPlaceholder title="Financeiro" />}
              />
              <Route
                path="/reports"
                element={<SectionPlaceholder title="Relatórios" />}
              />
            </Route>
            <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>
            <Route
              path="/settings"
              element={<SectionPlaceholder title="Configurações" />}
            />
            <Route path="/forbidden" element={<ForbiddenPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}