import apiClient from "./client";

export const getClientByUsername = (username) =>
  apiClient.get(`/api/hrms/survey/client/${username}`).then((r) => r.data);

export const submitSurvey = (data) => apiClient.post("/api/hrms/survey/submit", data).then((r) => r.data);

export const listSurveyResults = (params) =>
  apiClient.get("/api/hrms/admin/survey/results", { params }).then((r) => r.data);

export const exportSurveyResults = () =>
  apiClient.get("/api/hrms/admin/survey/export", { responseType: "blob" }).then((r) => r.data);
