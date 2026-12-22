import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginForm } from '../../features/auth';
import { ServiceOrdersPage } from '../../features/service-orders/pages/ServiceOrdersPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/forbidden" element={<h2>403 — Sem permissão</h2>} />

        <Route element={<ProtectedRoute />}>
          <Route path="/service-orders" element={<ServiceOrdersPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/service-orders" replace />} />
      </Routes>
    </BrowserRouter>
  );
}