import kmsApiClient from "./client";

export const uploadFile = ({ dept, account, category, subCategory, userType, fileDesc, file }) => {
  const form = new FormData();
  form.append("dept", dept);
  form.append("account", account);
  form.append("category", category);
  form.append("filedesc", fileDesc);
  form.append("user_type", userType);
  form.append("sub_category", subCategory);
  form.append("doc", file);
  return kmsApiClient.post("/api/lms/fileUpload", form).then((r) => r.data);
};

export const editFile = (fileId, { dept, account, category, fileDesc, userType }) =>
  kmsApiClient
    .post(`/api/lms/editfile/${fileId}`, { dept, account, category, fileDesc, userType })
    .then((r) => r.data);

export const deleteFile = (fileId) =>
  kmsApiClient.delete(`/api/lms/remove/${fileId}`).then((r) => r.data);

export const getContentDetails = ({ categoryId, departmentId, accountId, name } = {}) =>
  kmsApiClient
    .get("/api/lms/getContentDetails", {
      params: {
        category_id: categoryId || undefined,
        department_id: departmentId || undefined,
        account_id: accountId || undefined,
        name: name || undefined,
      },
    })
    .then((r) => r.data);

// Fire-and-forget: logs that this user opened this file, feeding the Admin Reports
// "KMS Usage" report. Callers should not await/block navigation on this.
export const recordFileView = (fileId) => kmsApiClient.post(`/api/lms/files/${fileId}/view`).then((r) => r.data);
