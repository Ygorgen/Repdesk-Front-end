import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { tokenStorage } from '../../../shared/api/tokenStorage';
import { authApi } from '../api/authApi';
import type { AuthUser, LoginRequest, Role } from '../model/auth.types';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  logout: () => void;
  hasRole: (role: Role) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BYPASS_AUTH = import.meta.env.VITE_BYPASS_AUTH === 'true';

const DEV_USER: AuthUser = {
  id: 'dev-user',
  name: 'Ygor (Modo Dev)',
  email: 'dev@repdesk.com',
  tenantName: 'Assistência Matriz',
  roles: ['ADMIN', 'TECHNICIAN', 'ATTENDANT'],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(BYPASS_AUTH ? DEV_USER : null);
  const [isLoading, setIsLoading] = useState(!BYPASS_AUTH);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(BYPASS_AUTH ? DEV_USER : null);
  }, []);

  useEffect(() => {
    if (BYPASS_AUTH) return;

    const handleUnauthorized = () => logout();
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (BYPASS_AUTH) return;

    const bootstrap = async () => {
      if (!tokenStorage.get()) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authApi.me();
        setUser(currentUser);
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, [logout]);

  const login = useCallback(async (payload: LoginRequest) => {
    if (BYPASS_AUTH) {
      setUser(DEV_USER);
      return;
    }

    const { accessToken, user: loggedUser } = await authApi.login(payload);
    tokenStorage.set(accessToken);
    setUser(loggedUser);
  }, []);

  const hasRole = useCallback(
    (role: Role) => Boolean(user?.roles.includes(role)),
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      hasRole,
    }),
    [user, isLoading, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}