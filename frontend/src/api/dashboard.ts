import api from "./client";
import type { DashboardResponse, PortalDashboard, TrainingPlan, TrainingStep, Dog, Session, Comment, BehaviorCase } from "../types";

export const dashboardApi = {
  getEducatorDashboard: () =>
    api.get<DashboardResponse>("/dashboard"),
};

export const portalApi = {
  getDashboard: () =>
    api.get<PortalDashboard>("/portal/dashboard"),

  getDogs: () =>
    api.get<Dog[]>("/portal/dogs"),

  getCases: () =>
    api.get<BehaviorCase[]>("/portal/cases"),

  getCase: (id: string) =>
    api.get<BehaviorCase>(`/portal/cases/${id}`),

  getPlans: () =>
    api.get<TrainingPlan[]>("/portal/plans"),

  getPlanSteps: (planId: string) =>
    api.get<TrainingStep[]>(`/portal/plans/${planId}/steps`),

  completeStep: (stepId: string) =>
    api.patch<TrainingStep>(`/portal/steps/${stepId}/complete`),

  getSessions: () =>
    api.get<Session[]>("/portal/sessions"),

  addComment: (data: { entity_type: string; entity_id: string; content: string }) =>
    api.post<Comment>("/portal/comments", data),

  uploadFile: (entityType: string, entityId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/portal/files", formData, {
      params: { entity_type: entityType, entity_id: entityId },
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
