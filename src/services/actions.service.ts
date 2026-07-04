import api from '@/lib/api';
import type { ApiResponse } from '@/types/api.types';

export interface ActionPayload {
  version: number;
  remarks?: string;
  forward_to_user_id?: string;
  forward_to_office_id?: string;
}

export interface CommentPayload {
  content: string;
  is_internal: boolean;
}

export interface ReassignPayload {
  new_handler_id: string;
  version: number;
  remarks?: string;
}

export const actionsService = {
  approve: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/approve`, payload);
    return data.data;
  },
  reject: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/reject`, payload);
    return data.data;
  },
  forward: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/forward`, payload);
    return data.data;
  },
  requestInfo: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/request-info`, payload);
    return data.data;
  },
  resolve: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/resolve`, payload);
    return data.data;
  },
  return: async (requestId: string, payload: ActionPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/return`, payload);
    return data.data;
  },
  addComment: async (requestId: string, payload: CommentPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/comments`, payload);
    return data.data;
  },
  reassign: async (requestId: string, payload: ReassignPayload) => {
    const { data } = await api.post<ApiResponse<any>>(`/requests/${requestId}/reassign`, payload);
    return data.data;
  },
};
