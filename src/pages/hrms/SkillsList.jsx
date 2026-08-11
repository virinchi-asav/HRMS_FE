import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as skillsApi from "../../api/skills";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";
import { useAuth } from "../../context/AuthContext";

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default function SkillsList() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [department, setDepartment] = useState("");
  const [activeInProject, setActiveInProject] = useState("");
  const [skillGap, setSkillGap] = useState("");
  const [reporterId, setReporterId] = useState("");

  const params = {
    page,
    size: 10,
    department: department || undefined,
    active_in_the_project: activeInProject || undefined,
    skill_gap: skillGap || undefined,
    reporter_id: reporterId || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ["skills", params],
    queryFn: () => skillsApi.listSkills(params),
  });

  // For a Manager/Admin/BU Head, "reporters" holds their reportees/org (never including
  // themselves - see skill_service.get_reporters), so a single reportee still means
  // there's someone else's skills to distinguish. A plain employee's list is just
  // themselves, so comparing IDs (not just length) is what actually tells these apart.
  const showsMultipleEmployees = (data?.reporters || []).some((r) => r.id !== user.id);

  const deleteMutation = useMutation({
    mutationFn: (skillId) => skillsApi.deleteSkill(skillId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["skills"] }),
  });

  async function handleExport() {
    const blob = await skillsApi.exportSkills(params);
    downloadBlob(blob, "filtered_skills.xlsx");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Skills</h4>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={handleExport}>
            <i className="bi bi-download me-1" />
            Export
          </button>
          <Link className="btn btn-primary btn-sm" to="/hrms/skills/add">
            <i className="bi bi-plus-lg me-1" />
            Add Skill
          </Link>
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className={showsMultipleEmployees ? "col-md-3" : "col-md-4"}>
          <select
            className="form-select"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Departments</option>
            {data?.departments?.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className={showsMultipleEmployees ? "col-md-3" : "col-md-4"}>
          <select
            className="form-select"
            value={activeInProject}
            onChange={(e) => {
              setActiveInProject(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Active in Project: Any</option>
            <option value="1">Active in Project: Yes</option>
            <option value="0">Active in Project: No</option>
          </select>
        </div>
        <div className={showsMultipleEmployees ? "col-md-3" : "col-md-4"}>
          <select
            className="form-select"
            value={skillGap}
            onChange={(e) => {
              setSkillGap(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Skill Gap: Any</option>
            <option value="1">Has Skill Gap</option>
            <option value="0">No Skill Gap</option>
          </select>
        </div>
        {showsMultipleEmployees && (
          <div className="col-md-3">
            <select
              className="form-select"
              value={reporterId}
              onChange={(e) => {
                setReporterId(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Employees</option>
              {data.reporters.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {data?.department_proficiencies && Object.keys(data.department_proficiencies).length > 0 && (
        <div className="card mb-3">
          <div className="card-body">
            <h6 className="mb-2">Average Proficiency by Department</h6>
            <div className="d-flex flex-wrap gap-3">
              {Object.entries(data.department_proficiencies).map(([dept, avg]) => (
                <div key={dept} className="border rounded px-3 py-2 text-center">
                  <div className="fw-bold">{avg}%</div>
                  <div className="small text-muted">{dept}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
                    {showsMultipleEmployees && <th>Employee</th>}
                    <th>Skill</th>
                    <th>Category</th>
                    <th>Rating</th>
                    <th>Proficiency</th>
                    <th>Active</th>
                    <th>Skill Gap</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.page?.content?.map((s) => (
                    <tr key={s.skill_id}>
                      {showsMultipleEmployees && <td>{s.user_name || "-"}</td>}
                      <td>{s.skill_name}</td>
                      <td>{s.skill_category}</td>
                      <td>{s.rating}</td>
                      <td>{s.level_of_proficiency ? `${s.level_of_proficiency}%` : "-"}</td>
                      <td>{s.active_in_the_project ? <span className="badge bg-success">Yes</span> : <span className="badge bg-secondary">No</span>}</td>
                      <td>{s.skill_gap || "-"}</td>
                      <td className="text-end">
                        <Link className="btn btn-sm btn-outline-primary me-2" to={`/hrms/skills/edit/${s.skill_id}`}>
                          Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => window.confirm("Delete this skill?") && deleteMutation.mutate(s.skill_id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={data?.page?.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
