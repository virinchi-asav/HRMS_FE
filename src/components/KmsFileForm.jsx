import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import * as accountsApi from "../api/kmsAccounts";
import * as categoriesApi from "../api/kmsCategories";
import * as departmentsApi from "../api/kmsDepartments";
import * as subCategoriesApi from "../api/kmsSubCategories";
import * as userTypesApi from "../api/kmsUserTypes";
import { useAuth } from "../context/AuthContext";

const ALL_OPTION = { id: 0, name: "All" };

export default function KmsFileForm({ isEdit, initialData, onSubmit, submitting, error }) {
  const { user: currentUser } = useAuth();
  const isAdminOnly = currentUser.kms_role === "ADMIN";
  const isSuperAdmin = currentUser.kms_role === "SUPER_ADMIN";

  const { data: categories } = useQuery({ queryKey: ["kms-categories"], queryFn: categoriesApi.listCategories });
  const { data: departments } = useQuery({ queryKey: ["kms-departments"], queryFn: departmentsApi.listDepartments });
  const { data: allAccounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });
  const { data: subCategories } = useQuery({ queryKey: ["kms-subcategories"], queryFn: subCategoriesApi.listSubCategories });
  const { data: userTypes } = useQuery({ queryKey: ["kms-user-types"], queryFn: userTypesApi.listUserTypes });

  const [form, setForm] = useState(() => ({
    title: initialData?.title || "",
    fileDesc: initialData?.fileDescription || "",
    categoryId: initialData?.categoryId ?? "",
    departmentId: isAdminOnly ? currentUser.kms_department_id : initialData?.departmentId ?? "",
    accountId: isAdminOnly ? currentUser.kms_account_id : initialData?.accountId ?? "",
    userTypeId: initialData?.userTypeId ?? "",
    subCategoryId: initialData?.subCategoryId ?? "",
    file: null,
  }));

  const [scopedAccounts, setScopedAccounts] = useState(null);

  const selectedCategory = categories?.find((c) => c.categoryId === Number(form.categoryId));
  const unrestricted = !!selectedCategory?.unrestrictedCategory;
  const deptAccountDisabled = isAdminOnly || (unrestricted && isSuperAdmin);

  useEffect(() => {
    if (unrestricted) {
      if (isSuperAdmin) {
        setForm((f) => ({ ...f, departmentId: 0, accountId: 0, userTypeId: 1 }));
      } else {
        setForm((f) => ({ ...f, userTypeId: 1 }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unrestricted, isSuperAdmin]);

  useEffect(() => {
    if (form.departmentId !== "" && !unrestricted && !isAdminOnly) {
      accountsApi.getAccountsByDepartment(form.departmentId).then(setScopedAccounts);
    }
  }, [form.departmentId, unrestricted, isAdminOnly]);

  const accountOptions = scopedAccounts ?? allAccounts ?? [];

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <div className="mb-3">
        <label className="form-label">Title</label>
        <input className="form-control" value={form.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Description</label>
        <input className="form-control" required value={form.fileDesc} onChange={(e) => set("fileDesc", e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Category</label>
        <select className="form-select" required value={form.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}>
          <option value="">Select</option>
          {categories?.map((c) => (
            <option key={c.categoryId} value={c.categoryId}>
              {c.categoryName}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">Department</label>
        <select
          className="form-select"
          required
          disabled={deptAccountDisabled}
          value={form.departmentId}
          onChange={(e) => set("departmentId", Number(e.target.value))}
        >
          <option value="">Select</option>
          {(unrestricted ? [ALL_OPTION, ...(departments || [])] : departments || []).map((d) => (
            <option key={d.departmentId ?? d.id} value={d.departmentId ?? d.id}>
              {d.departmentName ?? d.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">Account Type</label>
        <select
          className="form-select"
          required
          disabled={deptAccountDisabled}
          value={form.accountId}
          onChange={(e) => set("accountId", Number(e.target.value))}
        >
          <option value="">Select</option>
          {(unrestricted ? [ALL_OPTION, ...accountOptions] : accountOptions).map((a) => (
            <option key={a.accountId ?? a.id} value={a.accountId ?? a.id}>
              {a.accountName ?? a.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">User Type</label>
        <select
          className="form-select"
          required
          disabled={unrestricted}
          value={form.userTypeId}
          onChange={(e) => set("userTypeId", Number(e.target.value))}
        >
          <option value="">Select</option>
          {userTypes?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">Sub Folder</label>
        <select className="form-select" value={form.subCategoryId} onChange={(e) => set("subCategoryId", Number(e.target.value))}>
          <option value="">None</option>
          {subCategories?.map((s) => (
            <option key={s.subCategoryId} value={s.subCategoryId}>
              {s.subCategoryName}
            </option>
          ))}
        </select>
      </div>
      {!isEdit && (
        <div className="mb-3">
          <label className="form-label">File</label>
          <input type="file" className="form-control" required onChange={(e) => set("file", e.target.files[0])} />
        </div>
      )}
      {isEdit && <p className="form-text">Uploaded file: {initialData.fileName} (re-upload not supported)</p>}
      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
