import { http } from '../../../shared/api/http';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
} from '../model/auth.types';

export const authApi = {
  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const { data } = await http.post<LoginResponse>('/auth/login', payload);
    return data;
  },

  me: async (): Promise<AuthUser> => {
    const { data } = await http.get<AuthUser>('/auth/me');
    return data;
  },
};
