import api from '@/lib/api';
import type { ApiResponse } from '@/types/api.types';

export interface PersonalTaskItem {
  id: string;
  title: string;
  description: string | null;
  category: 'GENERAL' | 'GRADING' | 'MEETING' | 'ADVISING' | 'RESEARCH';
  due_date: string | null;
  status: 'PENDING' | 'COMPLETED';
  sort_order: number;
}

export interface CommitteeItem {
  id: string;
  name: string;
  description: string | null;
  convener: { id: string; first_name: string; last_name: string };
  members: Array<{ id: string; user: { id: string; first_name: string; last_name: string }; role: string }>;
  status: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  activity_type: 'JOURNAL' | 'CONFERENCE' | 'BOOK_CHAPTER' | 'PATENT' | 'PROJECT_GRANT';
  venue: string | null;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'ACCEPTED' | 'PUBLISHED';
  co_authors: string[];
  deadline: string | null;
  notes: string | null;
  created_at: string;
}

export interface SupervisionGroupItem {
  id: string;
  title: string;
  group_type: 'THESIS' | 'PROJECT' | 'INTERNSHIP';
  semester: string | null;
  status: string;
  students: Array<{ student_id: string; name: string }>;
  logs?: Array<{
    id: string;
    log_type: string;
    title: string | null;
    content: string;
    meeting_date: string | null;
    logged_by: { first_name: string; last_name: string };
    created_at: string;
  }>;
}

export const productivityService = {
  // Tasks
  getTasks: async (): Promise<PersonalTaskItem[]> => {
    const { data } = await api.get<ApiResponse<PersonalTaskItem[]>>('/tasks');
    return data.data;
  },
  createTask: async (payload: Partial<PersonalTaskItem>): Promise<PersonalTaskItem> => {
    const { data } = await api.post<ApiResponse<PersonalTaskItem>>('/tasks', payload);
    return data.data;
  },
  updateTask: async (id: string, payload: Partial<PersonalTaskItem>): Promise<PersonalTaskItem> => {
    const { data } = await api.put<ApiResponse<PersonalTaskItem>>(`/tasks/${id}`, payload);
    return data.data;
  },
  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
  reorderTasks: async (taskIds: string[]): Promise<void> => {
    await api.post('/tasks/reorder', { task_ids: taskIds });
  },

  // Committees
  getCommittees: async (): Promise<CommitteeItem[]> => {
    const { data } = await api.get<ApiResponse<CommitteeItem[]>>('/committees');
    return data.data;
  },
  createCommittee: async (payload: { name: string; description?: string }): Promise<CommitteeItem> => {
    const { data } = await api.post<ApiResponse<CommitteeItem>>('/committees', payload);
    return data.data;
  },
  addCommitteeMember: async (committeeId: string, payload: { user_id: string; role?: string }): Promise<any> => {
    const { data } = await api.post<ApiResponse<any>>(`/committees/${committeeId}/members`, payload);
    return data.data;
  },
  removeCommitteeMember: async (committeeId: string, userId: string): Promise<void> => {
    await api.delete(`/committees/${committeeId}/members/${userId}`);
  },

  // Research
  getResearch: async (): Promise<ResearchItem[]> => {
    const { data } = await api.get<ApiResponse<ResearchItem[]>>('/research');
    return data.data;
  },
  createResearch: async (payload: Partial<ResearchItem>): Promise<ResearchItem> => {
    const { data } = await api.post<ApiResponse<ResearchItem>>('/research', payload);
    return data.data;
  },
  updateResearch: async (id: string, payload: Partial<ResearchItem>): Promise<ResearchItem> => {
    const { data } = await api.put<ApiResponse<ResearchItem>>(`/research/${id}`, payload);
    return data.data;
  },
  deleteResearch: async (id: string): Promise<void> => {
    await api.delete(`/research/${id}`);
  },

  // Supervision
  getSupervisionGroups: async (): Promise<SupervisionGroupItem[]> => {
    const { data } = await api.get<ApiResponse<SupervisionGroupItem[]>>('/supervision');
    return data.data;
  },
  getSupervisionGroup: async (id: string): Promise<SupervisionGroupItem> => {
    const { data } = await api.get<ApiResponse<SupervisionGroupItem>>(`/supervision/${id}`);
    return data.data;
  },
  createSupervisionGroup: async (payload: Partial<SupervisionGroupItem>): Promise<SupervisionGroupItem> => {
    const { data } = await api.post<ApiResponse<SupervisionGroupItem>>('/supervision', payload);
    return data.data;
  },
  createSupervisionLog: async (
    groupId: string,
    payload: { log_type: string; title?: string; content: string; meeting_date?: string }
  ): Promise<any> => {
    const { data } = await api.post<ApiResponse<any>>(`/supervision/${groupId}/logs`, payload);
    return data.data;
  },
};
