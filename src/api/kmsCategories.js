import kmsApiClient from "./client";

export const listCategories = () =>
  kmsApiClient.get("/api/lms/category/categories").then((r) => r.data.content || []);

export const createCategory = ({ categoryName, categoryDescription, unrestrictedCategory }) =>
  kmsApiClient
    .post("/api/lms/category/add", { categoryName, categoryDescription, unrestrictedCategory })
    .then((r) => r.data);

export const updateCategory = (id, { categoryName, categoryDescription, unrestrictedCategory }) =>
  kmsApiClient
    .put(`/api/lms/category/edit/${id}`, { categoryName, categoryDescription, unrestrictedCategory })
    .then((r) => r.data);

export const deleteCategory = (id) =>
  kmsApiClient.delete(`/api/lms/category/delete/${id}`).then((r) => r.data);
