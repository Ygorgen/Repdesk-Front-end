export type Role = 'ADMIN' | 'TECHNICIAN' | 'ATTENDANT';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  tenantName: string;
  enabled: boolean;
  roles: Role[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}