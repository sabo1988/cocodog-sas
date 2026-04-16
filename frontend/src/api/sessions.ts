import api from "./client";
import type { Session, PaginatedResponse } from "../types";

export const sessionsApi = {
  list: (params?: { dog_id?: string; plan_id?: string; skip?: number; limit?: number }) =>
    api.get<PaginatedResponse<Session>>("/sessions", { params }),

  get: (id: string) => api.get<Session>(`/sessions/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<Session>("/sessions", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Session>(`/sessions/${id}`, data),

  delete: (id: string) => api.delete(`/sessions/${id}`),
};
