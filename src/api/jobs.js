import apiClient from "./client";

export const listJobs = () => apiClient.get("/api/hrms/jobs").then((r) => r.data);
export const createJob = (data) => apiClient.post("/api/hrms/jobs", data).then((r) => r.data);
export const getJob = (id) => apiClient.get(`/api/hrms/jobs/${id}`).then((r) => r.data);
export const updateJob = (id, data) => apiClient.put(`/api/hrms/jobs/${id}`, data).then((r) => r.data);
export const deleteJob = (id) => apiClient.delete(`/api/hrms/jobs/${id}`).then((r) => r.data);
export const restoreJob = (id) => apiClient.post(`/api/hrms/jobs/${id}/restore`).then((r) => r.data);

export const listPublicJobs = () => apiClient.get("/api/hrms/public/jobs").then((r) => r.data);
export const getPublicJob = (id) => apiClient.get(`/api/hrms/public/jobs/${id}`).then((r) => r.data);
