import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as departmentsApi from "../../api/kmsDepartments";
import ConfirmModal from "../../components/ConfirmModal";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";

const EMPTY_FORM = { departmentName: "", departmentDescription: "" };

export default function KmsDepartmentManagement() {
  const queryClient = useQueryClient();
  const { data: departments, isLoading } = useQuery({
    queryKey: ["kms-departments"],
    queryFn: departmentsApi.listDepartments,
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

  function openEdit(department) {
    setForm({
      departmentName: department.departmentName,
      departmentDescription: department.departmentDescription || "",
    });
    setError(null);
    setEditing(department);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      editing?.departmentId
        ? departmentsApi.updateDepartment(editing.departmentId, form)
        : departmentsApi.createDepartment(form),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["kms-departments"] });
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this department."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => departmentsApi.deleteDepartment(id),
    onSuccess: () => {
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["kms-departments"] });
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Manage Departments</h4>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1" />
          Add Department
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
                {departments?.map((d) => (
                  <tr key={d.departmentId}>
                    <td>{d.departmentId}</td>
                    <td>{d.departmentName}</td>
                    <td>{d.departmentDescription || "-"}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(d)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(d)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {departments?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted py-3">
                      No departments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        show={!!editing}
        title={editing?.departmentId ? "Edit Department" : "Create Department"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !form.departmentName.trim()}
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
            value={form.departmentName}
            onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.departmentDescription}
            onChange={(e) => setForm({ ...form, departmentDescription: e.target.value })}
          />
        </div>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        message={`Delete department "${deleting?.departmentName}"?`}
        busy={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutate(deleting.departmentId)}
      />
    </div>
  );
}
