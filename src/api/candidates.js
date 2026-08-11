import apiClient from "./client";

export const listCandidates = () => apiClient.get("/api/hrms/candidates").then((r) => r.data);
export const getCandidate = (id) => apiClient.get(`/api/hrms/candidates/${id}`).then((r) => r.data);
export const hrViewProfiles = (params) =>
  apiClient.get("/api/hrms/candidates/hr-profiles", { params }).then((r) => r.data);

export const applyForJob = (formFields, resumeFile) => {
  const form = new FormData();
  Object.entries(formFields).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") form.append(key, value);
  });
  form.append("resume", resumeFile);
  return apiClient.post("/api/hrms/public/candidates/apply", form).then((r) => r.data);
};
