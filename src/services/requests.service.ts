import api from '@/lib/api';
import type { ApiResponse, PaginatedResponse } from '@/types/api.types';

export interface RequestType {
  id: number;
  name: string;
  code: string;
  description: string | null;
  dynamic_schema: {
    fields: Array<{
      name: string;
      type: 'string' | 'number' | 'text' | 'date' | 'boolean';
      required: boolean;
      label: string;
    }>;
  };
}

export interface StudentRequest {
  id: string;
  request_id: string;
  status: string;
  priority: string;
  version: number;
  created_at: string;
  request_type: { name: string; code: string };
  handler_user: { first_name: string; last_name: string } | null;
  handler_office: { name: string; code: string } | null;
}

export interface FacultyRequest {
  id: string;
  request_id: string;
  status: string;
  priority: string;
  version: number;
  created_at: string;
  request_type: { name: string; code: string };
  student: {
    student_id: string;
    user: { first_name: string; last_name: string };
  };
}

export interface CreateRequestPayload {
  request_type_id: number;
  priority: string;
  dynamic_values: Record<string, any>;
  attachments?: Array<{
    file_name: string;
    file_key: string;
    file_url: string;
    file_type: string;
    file_size: number;
  }>;
}

export const requestsService = {
  getTypes: async (): Promise<RequestType[]> => {
    const { data } = await api.get<ApiResponse<RequestType[]>>('/requests/types');
    return data.data;
  },
  create: async (payload: CreateRequestPayload): Promise<any> => {
    const { data } = await api.post<ApiResponse<any>>('/requests', payload);
    return data.data;
  },
  getStudentRequests: async (params?: any): Promise<PaginatedResponse<StudentRequest>> => {
    const { data } = await api.get<PaginatedResponse<StudentRequest>>('/requests/student', { params });
    return data;
  },
  getFacultyRequests: async (params?: any): Promise<PaginatedResponse<FacultyRequest>> => {
    const { data } = await api.get<PaginatedResponse<FacultyRequest>>('/requests/faculty', { params });
    return data;
  },
  getById: async (id: string): Promise<any> => {
    const { data } = await api.get<ApiResponse<any>>(`/requests/${id}`);
    return data.data;
  },
  search: async (q: string): Promise<any[]> => {
    const { data } = await api.get<ApiResponse<any[]>>('/search', { params: { q } });
    return data.data;
  },
};
