import kmsApiClient from "./client";

export const listDepartments = () =>
  kmsApiClient.get("/api/lms/department/departments").then((r) => r.data.content || []);

export const createDepartment = ({ departmentName, departmentDescription }) =>
  kmsApiClient.post("/api/lms/department/add", { departmentName, departmentDescription }).then((r) => r.data);

export const updateDepartment = (id, { departmentName, departmentDescription }) =>
  kmsApiClient
    .put(`/api/lms/department/edit/${id}`, { departmentName, departmentDescription })
    .then((r) => r.data);

export const deleteDepartment = (id) =>
  kmsApiClient.delete(`/api/lms/department/delete/${id}`).then((r) => r.data);
