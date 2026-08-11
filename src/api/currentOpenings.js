import apiClient from "./client";

export const listCurrentOpenings = (params) =>
  apiClient.get("/api/hrms/current-openings", { params }).then((r) => r.data);
export const getFormOptions = () =>
  apiClient.get("/api/hrms/current-openings/form-options").then((r) => r.data);
export const createCurrentOpening = (data) =>
  apiClient.post("/api/hrms/current-openings", data).then((r) => r.data);
export const getCurrentOpening = (id) =>
  apiClient.get(`/api/hrms/current-openings/${id}`).then((r) => r.data);
export const updateCurrentOpening = (id, data) =>
  apiClient.put(`/api/hrms/current-openings/${id}`, data).then((r) => r.data);
export const deleteCurrentOpening = (id) =>
  apiClient.delete(`/api/hrms/current-openings/${id}`).then((r) => r.data);
export const restoreCurrentOpening = (id) =>
  apiClient.post(`/api/hrms/current-openings/${id}/restore`).then((r) => r.data);
