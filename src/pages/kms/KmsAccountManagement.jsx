import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as accountsApi from "../../api/kmsAccounts";
import * as departmentsApi from "../../api/kmsDepartments";
import ConfirmModal from "../../components/ConfirmModal";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";

const EMPTY_FORM = { accountName: "", accountDescription: "", departmentId: "" };

export default function KmsAccountManagement() {
  const queryClient = useQueryClient();
  const { data: accounts, isLoading } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });
  const { data: departments } = useQuery({ queryKey: ["kms-departments"], queryFn: departmentsApi.listDepartments });

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  function departmentName(departmentId) {
    return departments?.find((d) => d.departmentId === departmentId)?.departmentName || "-";
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setEditing({});
  }

  function openEdit(account) {
    setForm({
      accountName: account.accountName,
      accountDescription: account.accountDescription || "",
      departmentId: account.departmentId ?? "",
    });
    setError(null);
    setEditing(account);
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { ...form, departmentId: form.departmentId === "" ? null : Number(form.departmentId) };
      return editing?.accountId
        ? accountsApi.updateAccount(editing.accountId, payload)
        : accountsApi.createAccount(payload);
    },
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["kms-accounts"] });
    },
    onError: (err) => setError(err.response?.data?.message || "Could not save this account."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => accountsApi.deleteAccount(id),
    onSuccess: () => {
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["kms-accounts"] });
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Manage Account Types</h4>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1" />
          Add Account Type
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
                  <th>Department</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {accounts?.map((a) => (
                  <tr key={a.accountId}>
                    <td>{a.accountId}</td>
                    <td>{a.accountName}</td>
                    <td>{a.accountDescription || "-"}</td>
                    <td>{departmentName(a.departmentId)}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(a)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(a)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {accounts?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      No account types found.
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
        title={editing?.accountId ? "Edit Account Type" : "Create Account Type"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !form.accountName.trim()}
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
            value={form.accountName}
            onChange={(e) => setForm({ ...form, accountName: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.accountDescription}
            onChange={(e) => setForm({ ...form, accountDescription: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Department</label>
          <select
            className="form-select"
            value={form.departmentId}
            onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
          >
            <option value="">None</option>
            {departments?.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        message={`Delete account type "${deleting?.accountName}"?`}
        busy={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutate(deleting.accountId)}
      />
    </div>
  );
}
