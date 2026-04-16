import api from "./client";

export interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUserCreate {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

export const adminApi = {
  listUsers: () => api.get<AdminUser[]>("/admin/users"),

  createUser: (data: AdminUserCreate) =>
    api.post<AdminUser>("/admin/users", data),

  toggleActive: (userId: string, is_active: boolean) =>
    api.patch<AdminUser>(`/admin/users/${userId}`, { is_active }),
};
