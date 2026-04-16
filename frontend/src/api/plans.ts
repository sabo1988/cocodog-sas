import api from "./client";
import type { TrainingPlan, PaginatedResponse } from "../types";

export const plansApi = {
  list: (params?: { case_id?: string; status?: string; search?: string; skip?: number; limit?: number }) =>
    api.get<PaginatedResponse<TrainingPlan>>("/plans", { params }),

  get: (id: string) => api.get<TrainingPlan>(`/plans/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<TrainingPlan>("/plans", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<TrainingPlan>(`/plans/${id}`, data),

  delete: (id: string) => api.delete(`/plans/${id}`),
};
