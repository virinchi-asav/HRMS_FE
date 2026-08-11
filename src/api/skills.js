import apiClient from "./client";

export const listSkills = (params) => apiClient.get("/api/hrms/skills", { params }).then((r) => r.data);
export const getFormOptions = () => apiClient.get("/api/hrms/skills/form-options").then((r) => r.data);
export const getSkill = (skillId) => apiClient.get(`/api/hrms/skills/${skillId}`).then((r) => r.data);
export const createSkill = (data) => apiClient.post("/api/hrms/skills", data).then((r) => r.data);
export const updateSkill = (skillId, data) =>
  apiClient.put(`/api/hrms/skills/${skillId}`, data).then((r) => r.data);
export const deleteSkill = (skillId) => apiClient.delete(`/api/hrms/skills/${skillId}`).then((r) => r.data);
export const restoreSkill = (skillId) =>
  apiClient.post(`/api/hrms/skills/${skillId}/restore`).then((r) => r.data);

export const uploadAttachment = (file) => {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post("/api/hrms/skills/attachments", form).then((r) => r.data.filename);
};

export const exportSkills = (params) =>
  apiClient.get("/api/hrms/skills/export", { params, responseType: "blob" }).then((r) => r.data);
