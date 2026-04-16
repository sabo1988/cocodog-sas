import api from "./client";
import type { TrainingStep } from "../types";

export const stepsApi = {
  listByPlan: (planId: string) =>
    api.get<TrainingStep[]>(`/steps/plan/${planId}`),

  get: (id: string) => api.get<TrainingStep>(`/steps/${id}`),

  create: (data: Record<string, unknown>) =>
    api.post<TrainingStep>("/steps", data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<TrainingStep>(`/steps/${id}`, data),

  delete: (id: string) => api.delete(`/steps/${id}`),

  reorder: (planId: string, stepIds: string[]) =>
    api.put<TrainingStep[]>(`/steps/plan/${planId}/reorder`, { step_ids: stepIds }),
};
