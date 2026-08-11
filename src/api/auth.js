import apiClient from "./client";

export const login = (email, password) =>
  apiClient.post("/api/hrms/auth/login", { email, password }).then((r) => r.data);

export const me = () => apiClient.get("/api/hrms/auth/me").then((r) => r.data);

export const changePassword = (currentPassword, password, passwordConfirm) =>
  apiClient
    .patch("/api/hrms/auth/change-password", {
      current_password: currentPassword,
      password,
      password_confirm: passwordConfirm,
    })
    .then((r) => r.data);

export const forgotPassword = (email) =>
  apiClient.post("/api/hrms/auth/forgot-password", { email }).then((r) => r.data);

export const resetPassword = (email, token, password) =>
  apiClient.post("/api/hrms/auth/reset-password", { email, token, password }).then((r) => r.data);
