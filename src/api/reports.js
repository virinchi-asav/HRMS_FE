import apiClient from "./client";

export const getTrainingReport = (params) =>
  apiClient.get("/api/hrms/reports/trainings", { params }).then((r) => r.data);

export const getKmsUsageReport = (params) =>
  apiClient.get("/api/hrms/reports/kms-usage", { params }).then((r) => r.data);
