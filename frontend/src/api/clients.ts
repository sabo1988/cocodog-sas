import api from "./client";
import type { Client, PaginatedResponse } from "../types";

export const clientsApi = {
  list: (params?: { search?: string; skip?: number; limit?: number }) =>
    api.get<PaginatedResponse<Client>>("/clients", { params }),

  get: (id: string) => api.get<Client>(`/clients/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<Client>("/clients", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Client>(`/clients/${id}`, data),

  delete: (id: string) => api.delete(`/clients/${id}`),
};
