import api from "./client";
import type { BehaviorCase, PaginatedResponse } from "../types";

export const casesApi = {
  list: (params?: {
    dog_id?: string;
    status?: string;
    category?: string;
    search?: string;
    skip?: number;
    limit?: number;
  }) => api.get<PaginatedResponse<BehaviorCase>>("/cases", { params }),

  get: (id: string) => api.get<BehaviorCase>(`/cases/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<BehaviorCase>("/cases", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<BehaviorCase>(`/cases/${id}`, data),

  delete: (id: string) => api.delete(`/cases/${id}`),
};
