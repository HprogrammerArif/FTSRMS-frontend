import api from '@/lib/api';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const notificationsService = {
  list: async (params?: any): Promise<PaginatedResponse<NotificationItem>> => {
    const { data } = await api.get<PaginatedResponse<NotificationItem>>('/notifications', { params });
    return data;
  },
  unreadCount: async (): Promise<number> => {
    const { data } = await api.get<ApiResponse<{ count: number }>>('/notifications/unread-count');
    return data.data.count;
  },
  markRead: async (id: string): Promise<any> => {
    const { data } = await api.put<ApiResponse<any>>(`/notifications/${id}/read`);
    return data.data;
  },
  markAllRead: async (): Promise<void> => {
    await api.put('/notifications/read-all');
  },
};
