import api from '@/lib/api';
import type { ApiResponse } from '@/types/api.types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  status: string;
  avatar_url: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', payload);
    return data.data;
  },
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
  refreshToken: async (): Promise<{ accessToken: string }> => {
    const { data } = await api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    return data.data;
  },
};
