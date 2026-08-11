import apiClient from "./client";

export const submitContactForm = (data) => apiClient.post("/api/hrms/public/contact", data).then((r) => r.data);
