import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../../shared/ui/AppShell';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { ServiceOrdersPage } from '../../features/service-orders/pages/ServiceOrdersPage';

function SectionPlaceholder({ title }: { title: string }) {
  return (
    <div className="max-w-5xl mx-auto rounded-xl border border-white/10 bg-[#16161a] p-6 space-y-2">
      <h1 className="text-xl font-semibold text-white">{title}</h1>
      <p className="text-sm text-zinc-400">
        Módulo em preparação para a próxima etapa do RepDesk.
      </p>
    </div>
  );
}

function WithShell({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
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
        <Route
          path="/customers"
          element={
            <WithShell>
              <SectionPlaceholder title="Clientes" />
            </WithShell>
          }
        />
        <Route
          path="/internal-services"
          element={
            <WithShell>
              <SectionPlaceholder title="Serviços internos" />
            </WithShell>
          }
        />
        <Route
          path="/finance"
          element={
            <WithShell>
              <SectionPlaceholder title="Financeiro" />
            </WithShell>
          }
        />
        <Route
          path="/reports"
          element={
            <WithShell>
              <SectionPlaceholder title="Relatórios" />
            </WithShell>
          }
        />
        <Route
          path="/settings"
          element={
            <WithShell>
              <SectionPlaceholder title="Configurações" />
            </WithShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}