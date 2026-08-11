import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import * as usersApi from "../../api/users";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import { ROLES, useAuth } from "../../context/AuthContext";
import { parseUtc } from "../../utils/dates";

const ASSIGNEE_STATUS_BADGES = {
  NOT_STARTED: "bg-secondary",
  IN_PROGRESS: "bg-info text-dark",
  SUBMITTED: "bg-success",
  AUTO_SUBMITTED: "bg-warning text-dark",
};

const QUESTION_TYPE_LABELS = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True / False",
  FILL_IN_BLANK: "Fill in the Blank",
  ENTER_ANSWER: "Enter Answer",
};

const DIFFICULTY_LABELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

export default function TaskAssessmentDetail() {
  const { taskId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canAssignTrainees = user.role === ROLES.ADMIN || user.role === ROLES.HR;

  const [assigning, setAssigning] = useState(false);
  const [traineeSearch, setTraineeSearch] = useState("");
  const [selectedTraineeIds, setSelectedTraineeIds] = useState([]);
  const [locationFilter, setLocationFilter] = useState("");
  const [error, setError] = useState(null);

  const { data: task, isLoading } = useQuery({
    queryKey: ["task-assessment", taskId],
    queryFn: () => taskAssessmentsApi.getTask(taskId),
  });

  const { data: trainees } = useQuery({
    queryKey: ["hrms-users", "team-member", traineeSearch],
    queryFn: () => usersApi.listUsers({ role: ROLES.TEAM_MEMBER, size: 50, search: traineeSearch || undefined }),
    enabled: assigning,
  });

  const { data: workLocations } = useQuery({
    queryKey: ["work-locations"],
    queryFn: usersApi.listWorkLocations,
    enabled: assigning,
  });

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["task-assessment", taskId] });
    queryClient.invalidateQueries({ queryKey: ["task-assessments"] });
  }

  const closeMutation = useMutation({
    mutationFn: () => taskAssessmentsApi.closeTask(taskId),
    onSuccess: refresh,
  });

  const [reassigningId, setReassigningId] = useState(null);
  const reassignMutation = useMutation({
    mutationFn: (traineeId) => taskAssessmentsApi.reassignTask(taskId, traineeId),
    onMutate: (traineeId) => setReassigningId(traineeId),
    onSuccess: () => {
      setReassigningId(null);
      refresh();
    },
    onError: (err) => {
      setReassigningId(null);
      setReassignError(err.response?.data?.detail || "Could not reassign this trainee.");
    },
  });
  const [reassignError, setReassignError] = useState(null);

  const assignMutation = useMutation({
    mutationFn: () => taskAssessmentsApi.assignTrainees(taskId, selectedTraineeIds),
    onSuccess: () => {
      setAssigning(false);
      setSelectedTraineeIds([]);
      refresh();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not assign trainees."),
  });

  const assignByLocationMutation = useMutation({
    mutationFn: () => taskAssessmentsApi.assignTraineesByLocation(taskId, locationFilter),
    onSuccess: () => {
      setAssigning(false);
      setLocationFilter("");
      refresh();
    },
    onError: (err) => setError(err.response?.data?.message || "Could not assign trainees at this location."),
  });

  function toggleTrainee(id) {
    setSelectedTraineeIds((ids) => (ids.includes(id) ? ids.filter((t) => t !== id) : [...ids, id]));
  }

  if (isLoading) return <PageSpinner />;
  if (!task) return <p className="text-muted">Task not found.</p>;

  const isManageView = Array.isArray(task.assignees);
  if (!isManageView) {
    return (
      <div className="alert alert-secondary">
        You don't manage this task. If it's assigned to you, open it from the{" "}
        <Link to="/hrms/task-assessments">Task Assessments list</Link>.
      </div>
    );
  }

  const alreadyAssignedIds = new Set(task.assignees.map((a) => a.trainee_id));

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h4 className="mb-1">{task.title}</h4>
          {task.description && <p className="text-muted mb-1">{task.description}</p>}
          <span className={`badge ${task.status === "OPEN" ? "bg-primary" : "bg-secondary"} me-2`}>{task.status}</span>
          {task.difficulty_level && <span className="badge bg-info text-dark me-2">{DIFFICULTY_LABELS[task.difficulty_level] || task.difficulty_level}</span>}
          <span className="text-muted small">
            {task.time_limit_minutes} min &middot; Pass at {task.pass_percentage}% &middot; {task.total_marks} total marks
            &middot; {task.max_attempts} attempt{task.max_attempts === 1 ? "" : "s"} allowed &middot; Created by {task.created_by_name}
          </span>
          {task.question_mode === "RANDOM" && (
            <div className="text-muted small mt-1">
              <i className="bi bi-shuffle me-1" />
              Each trainee is given {task.random_question_count} random question(s) from{" "}
              <strong>{task.source_bank_name || "the source bank"}</strong>
              {task.source_module_name && ` (module: ${task.source_module_name})`}.
            </div>
          )}
          {task.skill_name && (
            <div className="text-muted small mt-1">
              <i className="bi bi-mortarboard me-1" />
              Passing auto-logs skill: <strong>{task.skill_name}</strong>
              {task.skill_category && ` (${task.skill_category})`}
            </div>
          )}
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-end">
          <Link className="btn btn-sm btn-outline-secondary" to={`/hrms/task-assessments/${taskId}/report`}>
            <i className="bi bi-bar-chart me-1" />
            Report
          </Link>
          {canAssignTrainees && (
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => {
                setError(null);
                setSelectedTraineeIds([]);
                setAssigning(true);
              }}
            >
              Assign Trainees
            </button>
          )}
          {task.status === "OPEN" && (
            <button className="btn btn-sm btn-outline-danger" disabled={closeMutation.isPending} onClick={() => closeMutation.mutate()}>
              {closeMutation.isPending ? "Closing..." : "Close Task"}
            </button>
          )}
        </div>
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-header">Questions</div>
        <div className="card-body p-0">
          <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Module</th>
                <th>Type</th>
                <th>Question</th>
                <th>Correct Answer</th>
                <th>Marks</th>
              </tr>
            </thead>
            <tbody>
              {task.questions.map((q) => (
                <tr key={q.id}>
                  <td>{q.module_name || "-"}</td>
                  <td>{QUESTION_TYPE_LABELS[q.question_type] || q.question_type}</td>
                  <td>{q.question_text}</td>
                  <td>
                    {q.question_type === "MULTIPLE_CHOICE" ? (
                      <ul className="mb-0 ps-3">
                        {q.options.map((o) => (
                          <li key={o.id} className={o.is_correct ? "text-success fw-semibold" : ""}>
                            {o.option_text}
                            {o.is_correct && <i className="bi bi-check-lg ms-1" />}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-success fw-semibold">{q.correct_answer_text}</span>
                    )}
                  </td>
                  <td>{q.marks}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header">Assignees</div>
        {reassignError && <div className="alert alert-danger py-2 mb-0 rounded-0">{reassignError}</div>}
        <div className="card-body p-0">
          <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Trainee</th>
                <th>Status</th>
                <th>Attempt</th>
                <th>Started</th>
                <th>Submitted</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Result</th>
                {canAssignTrainees && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {task.assignees.map((a) => (
                <tr key={a.id}>
                  <td>{a.trainee_name}</td>
                  <td>
                    <span className={`badge ${ASSIGNEE_STATUS_BADGES[a.status] || "bg-secondary"}`}>
                      {a.status.replace(/_/g, " ")}
                    </span>
                    {a.submit_reason === "TAB_SWITCH" && (
                      <span className="badge bg-danger ms-1" title="Auto-submitted after a tab switch was detected">
                        Tab Switch
                      </span>
                    )}
                  </td>
                  <td>
                    {a.attempt_number} / {a.max_attempts}
                    {a.locked_out && <span className="badge bg-danger ms-1">Failed all attempts</span>}
                  </td>
                  <td>{a.started_at ? parseUtc(a.started_at).toLocaleString() : "-"}</td>
                  <td>{a.submitted_at ? parseUtc(a.submitted_at).toLocaleString() : "-"}</td>
                  <td>{a.marks_obtained != null ? `${a.marks_obtained} / ${a.total_marks}` : "-"}</td>
                  <td>{a.percentage != null ? `${a.percentage}%` : "-"}</td>
                  <td>
                    {a.passed == null ? (
                      "-"
                    ) : a.passed ? (
                      <span className="badge bg-success">Passed</span>
                    ) : (
                      <span className="badge bg-danger">Failed</span>
                    )}
                  </td>
                  {canAssignTrainees && (
                    <td>
                      {a.locked_out && (
                        <button
                          className="btn btn-sm btn-outline-warning"
                          disabled={reassignMutation.isPending && reassigningId === a.trainee_id}
                          onClick={() => {
                            setReassignError(null);
                            reassignMutation.mutate(a.trainee_id);
                          }}
                        >
                          {reassignMutation.isPending && reassigningId === a.trainee_id ? "Reassigning..." : "Reassign"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {task.assignees.length === 0 && (
                <tr>
                  <td colSpan={canAssignTrainees ? 9 : 8} className="text-center text-muted py-3">
                    No trainees assigned yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      <Modal
        show={assigning}
        title="Assign Trainees"
        onClose={() => setAssigning(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setAssigning(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              disabled={assignMutation.isPending || selectedTraineeIds.length === 0}
              onClick={() => assignMutation.mutate()}
            >
              {assignMutation.isPending ? "Assigning..." : "Assign"}
            </button>
          </>
        }
      >
        {error && <div className="alert alert-danger py-2">{error}</div>}

        <div className="mb-3 d-flex gap-2 align-items-end">
          <div className="flex-grow-1">
            <label className="form-label small mb-1">Assign all employees at a work location</label>
            <select className="form-select form-select-sm" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
              <option value="">Select location</option>
              {workLocations?.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            disabled={!locationFilter || assignByLocationMutation.isPending}
            onClick={() => assignByLocationMutation.mutate()}
          >
            {assignByLocationMutation.isPending ? "Assigning..." : "Assign All"}
          </button>
        </div>
        <hr />

        <input
          className="form-control form-control-sm mb-2"
          placeholder="Search trainees by name..."
          value={traineeSearch}
          onChange={(e) => setTraineeSearch(e.target.value)}
        />
        <div className="border rounded p-2" style={{ maxHeight: 240, overflowY: "auto" }}>
          {trainees?.content
            ?.filter((u) => !alreadyAssignedIds.has(u.id))
            .map((u) => (
              <div className="form-check" key={u.id}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`assign-trainee-${u.id}`}
                  checked={selectedTraineeIds.includes(u.id)}
                  onChange={() => toggleTrainee(u.id)}
                />
                <label className="form-check-label" htmlFor={`assign-trainee-${u.id}`}>
                  {u.name}
                </label>
              </div>
            ))}
          {trainees?.content?.length === 0 && <p className="text-muted small mb-0">No matching trainees.</p>}
        </div>
      </Modal>
    </div>
  );
}
