import apiClient from "./client";

export const listPendingUpdateRequests = () =>
  apiClient.get("/api/hrms/admin/update-requests").then((r) => r.data);
export const listAllUpdateRequests = () =>
  apiClient.get("/api/hrms/admin/update-requests/all").then((r) => r.data);
export const handleUpdateRequest = (id, action, adminNote) =>
  apiClient
    .post(`/api/hrms/admin/update-requests/${id}`, { action, admin_note: adminNote })
    .then((r) => r.data);
export const requestProfileUpdate = (reason) =>
  apiClient.post("/api/hrms/update-requests", { reason }).then((r) => r.data);

export const getPendingProfiles = () => apiClient.get("/api/hrms/admin/profiles/pending").then((r) => r.data);
export const getProfileForReview = (id) => apiClient.get(`/api/hrms/admin/profiles/${id}`).then((r) => r.data);
export const submitProfileReview = (id, adminMessage, status) =>
  apiClient
    .post(`/api/hrms/admin/profiles/${id}/review`, { admin_message: adminMessage, status })
    .then((r) => r.data);

export const exportCandidatesXlsx = () =>
  apiClient.get("/api/hrms/admin/export-candidates", { responseType: "blob" }).then((r) => r.data);
