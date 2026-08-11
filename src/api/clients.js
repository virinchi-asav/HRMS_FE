import apiClient from "./client";

export const listClients = (params) => apiClient.get("/api/hrms/clients", { params }).then((r) => r.data);
export const createClient = (data) => apiClient.post("/api/hrms/clients", data).then((r) => r.data);
export const getClient = (id) => apiClient.get(`/api/hrms/clients/${id}`).then((r) => r.data);
export const updateClient = (id, data) => apiClient.put(`/api/hrms/clients/${id}`, data).then((r) => r.data);
export const deleteClient = (id) => apiClient.delete(`/api/hrms/clients/${id}`).then((r) => r.data);
export const restoreClient = (id) => apiClient.post(`/api/hrms/clients/${id}/restore`).then((r) => r.data);
