import apiClient from "./client";

export const getCertificateTemplate = () =>
  apiClient.get("/api/hrms/certificate-template").then((r) => r.data);

export const uploadCertificateTemplate = (file) => {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post("/api/hrms/certificate-template", form).then((r) => r.data);
};

export const listCertificates = (trainingId) =>
  apiClient.get(`/api/hrms/training/${trainingId}/certificates`).then((r) => r.data);

export const issueCertificate = (trainingId, traineeId, recipientName, issueDate) =>
  apiClient
    .post(`/api/hrms/training/${trainingId}/certificates`, {
      trainee_id: traineeId,
      recipient_name: recipientName,
      issue_date: issueDate,
    })
    .then((r) => r.data);
