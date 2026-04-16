import api from "./client";
import type { Dog, PaginatedResponse } from "../types";

export const dogsApi = {
  list: (params?: { client_id?: string; search?: string; skip?: number; limit?: number }) =>
    api.get<PaginatedResponse<Dog>>("/dogs", { params }),

  get: (id: string) => api.get<Dog>(`/dogs/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<Dog>("/dogs", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Dog>(`/dogs/${id}`, data),

  delete: (id: string) => api.delete(`/dogs/${id}`),
};
