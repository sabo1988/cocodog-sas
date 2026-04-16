import api from "./client";
import type { FileRecord, PaginatedResponse } from "../types";

export const filesApi = {
  list: (entityType: string, entityId: string) =>
    api.get<PaginatedResponse<FileRecord>>("/files", {
      params: { entity_type: entityType, entity_id: entityId },
    }),

  upload: (entityType: string, entityId: string, file: File, visibleToClient = true) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post<FileRecord>("/files", formData, {
      params: { entity_type: entityType, entity_id: entityId, visible_to_client: visibleToClient },
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  delete: (id: string) => api.delete(`/files/${id}`),

  downloadUrl: (filename: string) => `/api/files/download/${filename}`,
};
