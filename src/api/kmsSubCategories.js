import kmsApiClient from "./client";

export const listSubCategories = () =>
  kmsApiClient.get("/api/lms/subCategory/subCategories").then((r) => r.data.data?.content || []);

export const createSubCategory = ({ subCategoryName, subCategoryDescription }) =>
  kmsApiClient
    .post("/api/lms/subCategory/add", { subCategoryName, subCategoryDescription })
    .then((r) => r.data);

export const updateSubCategory = (id, { subCategoryName, subCategoryDescription }) =>
  kmsApiClient
    .put(`/api/lms/subCategory/edit/${id}`, { subCategoryName, subCategoryDescription })
    .then((r) => r.data);

export const deleteSubCategory = (id) =>
  kmsApiClient.delete(`/api/lms/subCategory/delete/${id}`).then((r) => r.data);
