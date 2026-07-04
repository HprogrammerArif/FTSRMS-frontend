export const AppRoutes = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  REQUESTS: '/requests',
  PERSONAL_TASKS: '/tasks',
  SUPERVISION: '/supervision',
  COMMITTEES: '/committees',
  RESEARCH: '/research',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  ADMIN: '/admin',
} as const;

export const UserRole = {
  STUDENT: 'STUDENT',
  FACULTY: 'FACULTY',
  DEPT_HEAD: 'DEPT_HEAD',
  OFFICE_STAFF: 'OFFICE_STAFF',
  ADMIN: 'ADMIN',
} as const;

export const RequestStatusLabels: Record<string, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  WAITING_FOR_STUDENT: 'Action Required',
  FORWARDED: 'Forwarded',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
};

export const RequestPriorityLabels: Record<string, string> = {
  LOW: 'Low',
  NORMAL: 'Normal',
  HIGH: 'High',
  URGENT: 'Urgent',
};
