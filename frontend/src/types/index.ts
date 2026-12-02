export type RoleName =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'HR_MANAGER'
  | 'HR_EXECUTIVE'
  | 'DEPARTMENT_MANAGER'
  | 'TEAM_LEAD'
  | 'EMPLOYEE';

export interface AuthEmployeeSummary {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatarUrl: string | null;
  departmentId: string | null;
  departmentName: string | null;
  designationName: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  employeeCode: string | null;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  role: RoleName;
  roleDisplayName: string;
  permissions: string[];
  employee: AuthEmployeeSummary | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}
