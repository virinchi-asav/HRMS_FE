import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as api from "../../api/skillConfigurations";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";

const EMPTY = { skill_name: "", skill_category: "", department: "", is_sub_skill_is_available: false, status: true };

export default function SkillConfigurationsList() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data, isLoading } = useQuery({
    queryKey: ["skill-configs", page, search, department],
    queryFn: () => api.listSkillConfigurations({ page, size: 10, search: search || undefined, department: department || undefined }),
  });

  const { data: departments } = useQuery({ queryKey: ["skill-config-departments"], queryFn: api.getDepartments });

  const saveMutation = useMutation({
    mutationFn: () => (editing?.id ? api.updateSkillConfiguration(editing.id, form) : api.createSkillConfiguration(form)),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["skill-configs"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteSkillConfiguration(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["skill-configs"] }),
  });

  function openNew() {
    setForm(EMPTY);
    setEditing({});
  }

  function openEdit(item) {
    setForm({
      skill_name: item.skill_name,
      skill_category: item.skill_category,
      department: item.department || "",
      is_sub_skill_is_available: !!item.is_sub_skill_is_available,
      status: !!item.status,
    });
    setEditing(item);
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Skill Configuration</h4>
        <button className="btn btn-primary btn-sm" onClick={openNew}>
          <i className="bi bi-plus-lg me-1" />
          Add Skill Config
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-8">
          <input
            className="form-control"
            placeholder="Search"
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
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Departments</option>
            {departments?.map((d) => (
              <option key={d} value={d}>
                {d}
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
                    <th>Skill Name</th>
                    <th>Category</th>
                    <th>Department</th>
                    <th>Sub-skills</th>
                    <th>Active</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((c) => (
                    <tr key={c.id}>
                      <td>{c.skill_name}</td>
                      <td>{c.skill_category}</td>
                      <td>{c.department || "-"}</td>
                      <td>{c.is_sub_skill_is_available ? "Yes" : "No"}</td>
                      <td>
                        <span className={`badge bg-${c.status ? "success" : "secondary"}`}>{c.status ? "Active" : "Inactive"}</span>
                      </td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(c)}>
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => window.confirm("Delete this skill configuration?") && deleteMutation.mutate(c.id)}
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
        title={editing?.id ? "Edit Skill Configuration" : "Add Skill Configuration"}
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
          <div className="col-6">
            <label className="form-label">Skill Name</label>
            <input className="form-control" value={form.skill_name} onChange={(e) => setForm({ ...form, skill_name: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Skill Category</label>
            <input className="form-control" value={form.skill_category} onChange={(e) => setForm({ ...form, skill_category: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Department</label>
            <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="col-6 d-flex align-items-end gap-3">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                checked={form.is_sub_skill_is_available}
                onChange={(e) => setForm({ ...form, is_sub_skill_is_available: e.target.checked })}
                id="subSkillAvailable"
              />
              <label className="form-check-label" htmlFor="subSkillAvailable">
                Sub-skills allowed
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                checked={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.checked })}
                id="statusActive"
              />
              <label className="form-check-label" htmlFor="statusActive">
                Active
              </label>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
