import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as subCategoriesApi from "../../api/kmsSubCategories";
import ConfirmModal from "../../components/ConfirmModal";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";

const EMPTY_FORM = { subCategoryName: "", subCategoryDescription: "" };

export default function KmsSubFolderManagement() {
  const queryClient = useQueryClient();
  const { data: subCategories, isLoading } = useQuery({
    queryKey: ["kms-subcategories"],
    queryFn: subCategoriesApi.listSubCategories,
  });

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  function openCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setEditing({});
  }

  function openEdit(subCategory) {
    setForm({
      subCategoryName: subCategory.subCategoryName,
      subCategoryDescription: subCategory.subCategoryDescription || "",
    });
    setError(null);
    setEditing(subCategory);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      editing?.subCategoryId
        ? subCategoriesApi.updateSubCategory(editing.subCategoryId, form)
        : subCategoriesApi.createSubCategory(form),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["kms-subcategories"] });
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this sub-folder."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => subCategoriesApi.deleteSubCategory(id),
    onSuccess: () => {
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["kms-subcategories"] });
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Manage Sub Folders</h4>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1" />
          Add Sub Folder
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {subCategories?.map((s) => (
                  <tr key={s.subCategoryId}>
                    <td>{s.subCategoryId}</td>
                    <td>{s.subCategoryName}</td>
                    <td>{s.subCategoryDescription || "-"}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(s)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        show={!!editing}
        title={editing?.subCategoryId ? "Edit Sub Folder" : "Create Sub Folder"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !form.subCategoryName.trim()}
            >
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input
            className="form-control"
            value={form.subCategoryName}
            onChange={(e) => setForm({ ...form, subCategoryName: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.subCategoryDescription}
            onChange={(e) => setForm({ ...form, subCategoryDescription: e.target.value })}
          />
        </div>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        message={`Delete sub-folder "${deleting?.subCategoryName}"?`}
        busy={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutate(deleting.subCategoryId)}
      />
    </div>
  );
}
