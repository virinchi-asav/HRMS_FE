import kmsApiClient from "./client";

export const listAccounts = () =>
  kmsApiClient.get("/api/lms/account/accounts").then((r) => r.data.content || []);

export const getAccountsByDepartment = (departmentId) =>
  kmsApiClient.get(`/api/lms/account/department/${departmentId}`).then((r) => r.data);

export const createAccount = ({ accountName, accountDescription, departmentId }) =>
  kmsApiClient
    .post("/api/lms/account/add", { accountName, accountDescription, departmentId })
    .then((r) => r.data);

export const updateAccount = (id, { accountName, accountDescription, departmentId }) =>
  kmsApiClient
    .put(`/api/lms/account/edit/${id}`, { accountName, accountDescription, departmentId })
    .then((r) => r.data);

export const deleteAccount = (id) =>
  kmsApiClient.delete(`/api/lms/account/delete/${id}`).then((r) => r.data);
