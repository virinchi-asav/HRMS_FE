import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as usersApi from "../../api/users";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";

const ROLE_LABELS = { 1: "Admin", 2: "HR", 4: "Candidate", 5: "Manager", 6: "Team Member", 7: "BU Head" };

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default function UsersList() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: 4 });
  const fileInputRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ["users", page, search, role],
    queryFn: () => usersApi.listUsers({ page, size: 10, search: search || undefined, role: role || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: () => usersApi.createUser(newUser),
    onSuccess: () => {
      setShowAdd(false);
      setNewUser({ name: "", email: "", role: 4 });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => usersApi.deleteUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const importMutation = useMutation({
    mutationFn: (file) => usersApi.importUsers(file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  async function handleExport() {
    const blob = await usersApi.exportUsers();
    downloadBlob(blob, "users.xlsx");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Users</h4>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
            <i className="bi bi-upload me-1" />
            Import
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="d-none"
            accept=".xlsx,.csv"
            onChange={(e) => e.target.files[0] && importMutation.mutate(e.target.files[0])}
          />
          <button className="btn btn-outline-secondary btn-sm" onClick={handleExport}>
            <i className="bi bi-download me-1" />
            Export
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
            <i className="bi bi-plus-lg me-1" />
            Add User
          </button>
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-8">
          <input
            className="form-control"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Roles</option>
            {Object.entries(ROLE_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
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
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Employee ID</th>
                    <th>KMS Department</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className="badge bg-secondary">{ROLE_LABELS[u.role] || u.role}</span>
                      </td>
                      <td>{u.employee_id || "-"}</td>
                      <td>{u.kms_department || "-"}</td>
                      <td className="text-end">
                        <Link className="btn btn-sm btn-outline-primary me-2" to={`/hrms/users/${u.id}`}>
                          View / Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => window.confirm(`Delete ${u.name}?`) && deleteMutation.mutate(u.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={data?.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal
        show={showAdd}
        title="Add User"
        onClose={() => setShowAdd(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create"}
            </button>
          </>
        }
      >
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input
            className="form-control"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Role</label>
          <select
            className="form-select"
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: Number(e.target.value) })}
          >
            {Object.entries(ROLE_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-muted small mb-0">A welcome email with a default password will be sent to this user.</p>
      </Modal>
    </div>
  );
}
