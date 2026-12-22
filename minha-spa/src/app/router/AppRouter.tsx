import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../../shared/ui/AppShell';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { ServiceOrdersPage } from '../../features/service-orders/pages/ServiceOrdersPage';
import { LoginForm } from '../../features/auth/components/LoginForm';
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

function WithShell({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <WithShell>
                <DashboardPage />
              </WithShell>
            }
          />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route
            path="/service-orders"
            element={
              <WithShell>
                <ServiceOrdersPage />
              </WithShell>
            }
          />
          <Route path="/customers" element={<WithShell><SectionPlaceholder title="Clientes" /></WithShell>} />
          <Route path="/internal-services" element={<WithShell><SectionPlaceholder title="Serviços internos" /></WithShell>} />
          <Route path="/finance" element={<WithShell><SectionPlaceholder title="Financeiro" /></WithShell>} />
          <Route path="/reports" element={<WithShell><SectionPlaceholder title="Relatórios" /></WithShell>} />
          <Route path="/settings" element={<WithShell><SectionPlaceholder title="Configurações" /></WithShell>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}