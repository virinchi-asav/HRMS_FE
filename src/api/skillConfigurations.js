import apiClient from "./client";

export const listSkillConfigurations = (params) =>
  apiClient.get("/api/hrms/skill-configurations", { params }).then((r) => r.data);
export const getDepartments = () =>
  apiClient.get("/api/hrms/skill-configurations/departments").then((r) => r.data);
export const getSkillCategories = (department) =>
  apiClient
    .get("/api/hrms/skill-configurations/skill-categories", { params: { department } })
    .then((r) => r.data);
export const createSkillConfiguration = (data) =>
  apiClient.post("/api/hrms/skill-configurations", data).then((r) => r.data);
export const getSkillConfiguration = (id) =>
  apiClient.get(`/api/hrms/skill-configurations/${id}`).then((r) => r.data);
export const updateSkillConfiguration = (id, data) =>
  apiClient.put(`/api/hrms/skill-configurations/${id}`, data).then((r) => r.data);
export const deleteSkillConfiguration = (id) =>
  apiClient.delete(`/api/hrms/skill-configurations/${id}`).then((r) => r.data);
export const restoreSkillConfiguration = (id) =>
  apiClient.post(`/api/hrms/skill-configurations/${id}/restore`).then((r) => r.data);
