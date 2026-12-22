import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, type Role } from '../../features/auth';

interface ProtectedRouteProps {
  requiredRole?: Role;
  requiredRoles?: Role[];
}

export function ProtectedRoute({ requiredRole, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasRole } = useAuth();

  if (isLoading) return <p>Validando sessão...</p>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const hasAccess = requiredRole
    ? hasRole(requiredRole)
    : requiredRoles
      ? requiredRoles.some(hasRole)
      : true;

  if (!hasAccess) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}