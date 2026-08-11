import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as categoriesApi from "../../api/kmsCategories";
import * as accountsApi from "../../api/kmsAccounts";
import * as contentApi from "../../api/kmsContent";
import * as departmentsApi from "../../api/kmsDepartments";
import ConfirmModal from "../../components/ConfirmModal";
import KmsFileForm from "../../components/KmsFileForm";
import KmsFileViewerContent from "../../components/KmsFileViewerContent";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";
import PageSpinner from "../../components/PageSpinner";
import { useAuth } from "../../context/AuthContext";

const PAGE_SIZE = 6;

export default function KmsFileManagement() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const isAdminOnly = currentUser.kms_role === "ADMIN";
  // Backend now rejects edit/delete from anyone outside this tier (ADMIN/SUPER_ADMIN) -
  // hide the buttons rather than let a Team Member/Candidate hit a 403.
  const canManageFiles = currentUser.kms_role === "ADMIN" || currentUser.kms_role === "SUPER_ADMIN";

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [departmentId, setDepartmentId] = useState(isAdminOnly ? currentUser.kms_department_id : "");
  const [accountId, setAccountId] = useState(isAdminOnly ? currentUser.kms_account_id : "");
  const [page, setPage] = useState(0);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const { data: categories } = useQuery({ queryKey: ["kms-categories"], queryFn: categoriesApi.listCategories });
  const { data: departments } = useQuery({ queryKey: ["kms-departments"], queryFn: departmentsApi.listDepartments });
  const { data: accounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });

  const filterParams = { name, categoryId, departmentId, accountId };
  const { data: grouped, isLoading } = useQuery({
    queryKey: ["kms-content", filterParams],
    queryFn: () => contentApi.getContentDetails(filterParams),
  });

  const files = (grouped || []).flatMap((g) => g.lmsContent || []);
  const sorted = [...files].sort((a, b) => b.fileId - a.fileId);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE) || 0;
  const pageItems = sorted.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["kms-content"] });
  }

  const createMutation = useMutation({
    mutationFn: (form) =>
      contentApi.uploadFile({
        dept: form.departmentId,
        account: form.accountId,
        category: form.categoryId,
        subCategory: form.subCategoryId || 0,
        userType: form.userTypeId,
        fileDesc: form.fileDesc,
        file: form.file,
      }),
    onSuccess: () => {
      setCreating(false);
      refresh();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not upload this file."),
  });

  const updateMutation = useMutation({
    mutationFn: (form) =>
      contentApi.editFile(editing.fileId, {
        dept: form.departmentId,
        account: form.accountId,
        category: form.categoryId,
        fileDesc: form.fileDesc,
        userType: form.userTypeId,
      }),
    onSuccess: () => {
      setEditing(null);
      refresh();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this file."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => contentApi.deleteFile(id),
    onSuccess: () => {
      setDeleting(null);
      refresh();
    },
    onError: (err) => setError(err.response?.data?.detail || "Could not delete this file."),
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">File Management</h4>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setError(null);
            setCreating(true);
          }}
        >
          <i className="bi bi-plus-lg me-1" />
          Upload File
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <input
            className="form-control"
            placeholder="Search by name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Categories</option>
            {categories?.map((c) => (
              <option key={c.categoryId} value={c.categoryId}>
                {c.categoryName}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            disabled={isAdminOnly}
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Departments</option>
            {departments?.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            disabled={isAdminOnly}
            value={accountId}
            onChange={(e) => {
              setAccountId(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Accounts</option>
            {accounts?.map((a) => (
              <option key={a.accountId} value={a.accountId}>
                {a.accountName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <>
              <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Account</th>
                    <th>Department</th>
                    <th>Category</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((f) => (
                    <tr key={f.fileId}>
                      <td>{f.fileName}</td>
                      <td>{f.account || "-"}</td>
                      <td>{f.department || "-"}</td>
                      <td>{f.category || "-"}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => setViewing(f)}>
                          View
                        </button>
                        {canManageFiles && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => {
                                setError(null);
                                setEditing(f);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => {
                                setError(null);
                                setDeleting(f);
                              }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {pageItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-3">
                        No files found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal show={creating} title="Upload File" onClose={() => setCreating(false)} size="lg">
        <KmsFileForm isEdit={false} submitting={createMutation.isPending} error={error} onSubmit={(form) => createMutation.mutate(form)} />
      </Modal>

      <Modal show={!!editing} title="Edit File" onClose={() => setEditing(null)} size="lg">
        {editing && (
          <KmsFileForm isEdit initialData={editing} submitting={updateMutation.isPending} error={error} onSubmit={(form) => updateMutation.mutate(form)} />
        )}
      </Modal>

      <Modal show={!!viewing} title={viewing?.title || viewing?.fileName} onClose={() => setViewing(null)} size="lg">
        <KmsFileViewerContent file={viewing} />
      </Modal>

      <ConfirmModal
        show={!!deleting}
        message={`Delete file "${deleting?.fileName}"?`}
        error={error}
        busy={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutate(deleting.fileId)}
      />
    </div>
  );
}
