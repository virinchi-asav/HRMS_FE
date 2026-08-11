import apiClient from "./client";

export const listUsers = (params) => apiClient.get("/api/hrms/users", { params }).then((r) => r.data);
export const listWorkLocations = () =>
  apiClient.get("/api/hrms/users/work-locations").then((r) => r.data.work_locations);
export const createUser = (data) => apiClient.post("/api/hrms/users", data).then((r) => r.data);
export const getUser = (id) => apiClient.get(`/api/hrms/users/${id}`).then((r) => r.data);
export const updateUser = (id, data) => apiClient.put(`/api/hrms/users/${id}`, data).then((r) => r.data);
export const deleteUser = (id) => apiClient.delete(`/api/hrms/users/${id}`).then((r) => r.data);

export const importUsers = (file) => {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post("/api/hrms/users/import", form).then((r) => r.data);
};

export const exportUsers = () =>
  apiClient.get("/api/hrms/users/export", { responseType: "blob" }).then((r) => r.data);

export const getMyProfile = () => apiClient.get("/api/hrms/users/me/profile").then((r) => r.data);

function buildProfileForm(data, files) {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  Object.entries(files || {}).forEach(([field, file]) => {
    if (file) form.append(field, file);
  });
  return form;
}

export const updateMyProfile = (data, files) =>
  apiClient.put("/api/hrms/users/me/profile", buildProfileForm(data, files)).then((r) => r.data);

export const getUserProfileForAdmin = (id) =>
  apiClient.get(`/api/hrms/users/${id}/profile`).then((r) => r.data);

export const updateUserProfileAsAdmin = (id, data, files) =>
  apiClient.put(`/api/hrms/users/${id}/profile`, buildProfileForm(data, files)).then((r) => r.data);
