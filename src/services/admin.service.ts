import api from '@/lib/api';
import type { ApiResponse } from '@/types/api.types';

export interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  status: string;
  created_at: string;
}

export interface AnalyticsOverview {
  totals: { requests: number; sla_breached: number; users: number };
  by_status: Array<{ status: string; count: number }>;
  by_type: Array<{ name: string; count: number }>;
  by_priority: Array<{ priority: string; count: number }>;
  by_role: Array<{ role: string; count: number }>;
}

export interface RequestTypeAdmin {
  id: number;
  name: string;
  code: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export const adminService = {
  // Users
  listUsers: async (params?: any) => {
    const { data } = await api.get<any>('/admin/users', { params });
    return data;
  },
  updateUserStatus: async (id: string, status: string) => {
    const { data } = await api.patch<ApiResponse<AdminUser>>(`/admin/users/${id}/status`, { status });
    return data.data;
  },
  updateUserRole: async (id: string, role: string) => {
    const { data } = await api.patch<ApiResponse<AdminUser>>(`/admin/users/${id}/role`, { role });
    return data.data;
  },
  deleteUser: async (id: string) => {
    await api.delete(`/admin/users/${id}`);
  },

  // Request types
  listRequestTypes: async (): Promise<RequestTypeAdmin[]> => {
    const { data } = await api.get<ApiResponse<RequestTypeAdmin[]>>('/admin/request-types');
    return data.data;
  },
  createRequestType: async (payload: { name: string; code: string; description?: string }) => {
    const { data } = await api.post<ApiResponse<RequestTypeAdmin>>('/admin/request-types', payload);
    return data.data;
  },
  toggleRequestType: async (id: number, is_active: boolean) => {
    const { data } = await api.patch<ApiResponse<RequestTypeAdmin>>(`/admin/request-types/${id}/toggle`, { is_active });
    return data.data;
  },

  // Analytics
  getAnalytics: async (): Promise<AnalyticsOverview> => {
    const { data } = await api.get<ApiResponse<AnalyticsOverview>>('/admin/analytics');
    return data.data;
  },

  // AI
  summarize: async (requestId: string): Promise<string> => {
    const { data } = await api.post<ApiResponse<{ summary: string }>>('/ai/summarize', { request_id: requestId });
    return data.data.summary;
  },
};
