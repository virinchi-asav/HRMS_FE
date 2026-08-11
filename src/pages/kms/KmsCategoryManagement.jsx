import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as categoriesApi from "../../api/kmsCategories";
import ConfirmModal from "../../components/ConfirmModal";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";

const EMPTY_FORM = { categoryName: "", categoryDescription: "", unrestrictedCategory: false };

export default function KmsCategoryManagement() {
  const queryClient = useQueryClient();
  const { data: categories, isLoading } = useQuery({
    queryKey: ["kms-categories"],
    queryFn: categoriesApi.listCategories,
  });

  const [editing, setEditing] = useState(null); // null closed, {} create, {...} edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  function openCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setEditing({});
  }

  function openEdit(category) {
    setForm({
      categoryName: category.categoryName,
      categoryDescription: category.categoryDescription || "",
      unrestrictedCategory: !!category.unrestrictedCategory,
    });
    setError(null);
    setEditing(category);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      editing?.categoryId
        ? categoriesApi.updateCategory(editing.categoryId, form)
        : categoriesApi.createCategory(form),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["kms-categories"] });
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this category."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => categoriesApi.deleteCategory(id),
    onSuccess: () => {
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["kms-categories"] });
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Manage Categories</h4>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1" />
          Add Category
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
                  <th>Unrestricted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {categories?.map((c) => (
                  <tr key={c.categoryId}>
                    <td>{c.categoryId}</td>
                    <td>{c.categoryName}</td>
                    <td>{c.categoryDescription || "-"}</td>
                    <td>
                      {c.unrestrictedCategory ? (
                        <span className="badge bg-success">Yes</span>
                      ) : (
                        <span className="badge bg-secondary">No</span>
                      )}
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(c)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(c)}>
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
        title={editing?.categoryId ? "Edit Category" : "Create Category"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !form.categoryName.trim()}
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
            value={form.categoryName}
            onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.categoryDescription}
            onChange={(e) => setForm({ ...form, categoryDescription: e.target.value })}
          />
        </div>
        <div className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id="unrestrictedCategory"
            checked={form.unrestrictedCategory}
            onChange={(e) => setForm({ ...form, unrestrictedCategory: e.target.checked })}
          />
          <label className="form-check-label" htmlFor="unrestrictedCategory">
            Unrestricted (visible to everyone, regardless of department/account)
          </label>
        </div>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        message={`Delete category "${deleting?.categoryName}"?`}
        busy={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutate(deleting.categoryId)}
      />
    </div>
  );
}
