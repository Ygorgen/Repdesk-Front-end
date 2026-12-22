import { http } from '../../../shared/api/http';
import type { AuthUser, Role } from '../../auth/model/auth.types';

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  role: Role;
  password?: string;
}

export const usersApi = {
  list: async (): Promise<AuthUser[]> => {
    const { data } = await http.get<AuthUser[]>('/users');
    return data;
  },

  create: async (request: CreateUserRequest): Promise<AuthUser> => {
    const { data } = await http.post<AuthUser>('/users', request);
    return data;
  },

  update: async (id: string, request: UpdateUserRequest): Promise<AuthUser> => {
    const { data } = await http.put<AuthUser>(
      `/users/${encodeURIComponent(id)}`,
      request,
    );
    return data;
  },

  setEnabled: async (id: string, enabled: boolean): Promise<AuthUser> => {
    const { data } = await http.patch<AuthUser>(
      `/users/${encodeURIComponent(id)}/activation`,
      { enabled },
    );
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await http.delete(`/users/${encodeURIComponent(id)}`);
  },
};
