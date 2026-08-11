import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as api from "../../api/currentOpenings";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";

const EMPTY = { job_title: "", description: "", skills: [], account: "", department: "", status: "", notes: "" };

export default function CurrentOpeningsList() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data, isLoading } = useQuery({
    queryKey: ["current-openings", page],
    queryFn: () => api.listCurrentOpenings({ page, size: 10 }),
  });

  const { data: options } = useQuery({ queryKey: ["current-openings-options"], queryFn: api.getFormOptions });

  const saveMutation = useMutation({
    mutationFn: () => (editing?.id ? api.updateCurrentOpening(editing.id, form) : api.createCurrentOpening(form)),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["current-openings"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteCurrentOpening(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["current-openings"] }),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => api.restoreCurrentOpening(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["current-openings"] }),
  });

  function openNew() {
    setForm(EMPTY);
    setEditing({});
  }

  function openEdit(item) {
    setForm({
      job_title: item.job_title,
      description: item.description || "",
      skills: item.skills || [],
      account: item.account || "",
      department: item.department || "",
      status: item.status || "",
      notes: item.notes || "",
    });
    setEditing(item);
  }

  function toggleSkill(skill) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter((s) => s !== skill) : [...f.skills, skill],
    }));
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Current Openings</h4>
        <button className="btn btn-primary btn-sm" onClick={openNew}>
          <i className="bi bi-plus-lg me-1" />
          Add Opening
        </button>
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
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Account</th>
                    <th>Skills</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((o) => (
                    <tr key={o.id}>
                      <td>{o.job_title}</td>
                      <td>{o.department || "-"}</td>
                      <td>{o.account || "-"}</td>
                      <td className="small">{(o.skills || []).join(", ")}</td>
                      <td>{o.status || "-"}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(o)}>
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => window.confirm("Delete this opening?") && deleteMutation.mutate(o.id)}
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
        show={!!editing}
        title={editing?.id ? "Edit Opening" : "Add Opening"}
        size="lg"
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Job Title</label>
            <input className="form-control" value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Department</label>
            <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              <option value="">Select</option>
              {options?.departments?.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Account</label>
            <select className="form-select" value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })}>
              <option value="">Select</option>
              {options?.accounts?.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Skills</label>
            <div className="d-flex flex-wrap gap-2">
              {options?.skills?.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  className={`btn btn-sm ${form.skills.includes(skill) ? "btn-primary" : "btn-outline-secondary"}`}
                  onClick={() => toggleSkill(skill)}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Status</label>
            <input className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Notes</label>
            <textarea className="form-control" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
