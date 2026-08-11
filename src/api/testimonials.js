import apiClient from "./client";

export const listTestimonials = () => apiClient.get("/api/hrms/testimonials").then((r) => r.data);
