import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as accountsApi from "../../api/kmsAccounts";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import * as trainingApi from "../../api/training";
import * as usersApi from "../../api/users";
import { ROLES, useAuth } from "../../context/AuthContext";

const CUSTOM_PREFIX = "custom:";

const DIFFICULTY_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];
const DIFFICULTY_LABELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

// The fixed set of draw sizes HR can pick from for a RANDOM-mode task, matching the
// backend's ALLOWED_RANDOM_COUNTS - meant for large (100+) question banks where hand-
// picking every question isn't practical.
const RANDOM_COUNT_OPTIONS = [10, 15, 20, 25, 50];

const EMPTY_FORM = {
  title: "",
  description: "",
  time_limit_minutes: 30,
  pass_percentage: 40,
  max_attempts: 3,
  question_mode: "MANUAL",
  random_question_count: null,
  difficulty_level: "",
  skill_name: "",
  skill_category: "",
  question_ids: [],
  trainee_ids: [],
};

export default function TaskAssessmentForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const trainingId = searchParams.get("training_id");
  const linkedTraineeId = searchParams.get("trainee_id");
  // Linked mode (HR giving the Task Assessment for one specific Trainee of a
  // completed training) always fixes the assignee - the trainee-picker section is
  // replaced with a note instead. Standalone task creation keeps the normal picker,
  // gated to HR/Admin same as before.
  const isLinkedToTraining = !!trainingId && !!linkedTraineeId;
  const canAssignTrainees = user.role === ROLES.ADMIN || user.role === ROLES.HR;

  const [form, setForm] = useState(EMPTY_FORM);
  const [accountTypeFilter, setAccountTypeFilter] = useState("");
  const [bankId, setBankId] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [traineeSearch, setTraineeSearch] = useState("");
  const [assignLocation, setAssignLocation] = useState("");
  const [error, setError] = useState(null);

  const { data: linkedTraining } = useQuery({
    queryKey: ["training", trainingId],
    queryFn: () => trainingApi.getTraining(trainingId),
    enabled: isLinkedToTraining,
  });

  useEffect(() => {
    if (!isLinkedToTraining || !linkedTraining) return;
    const traineeName = linkedTraining.trainees.find((t) => String(t.id) === linkedTraineeId)?.name || "Trainee";
    setForm((f) => ({
      ...f,
      title: f.title || `${linkedTraining.topic} - Assessment for ${traineeName}`,
      trainee_ids: [Number(linkedTraineeId)],
    }));
  }, [isLinkedToTraining, linkedTraining, linkedTraineeId]);

  const { data: kmsAccounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });

  const { data: banks } = useQuery({
    queryKey: ["task-assessment-banks", "all"],
    queryFn: () => taskAssessmentsApi.listBanks({ size: 1000 }),
  });

  const { data: moduleNames } = useQuery({
    queryKey: ["task-assessment-bank", bankId, "modules"],
    queryFn: () => taskAssessmentsApi.listModuleNames(bankId),
    enabled: !!bankId,
  });

  const { data: bankQuestions } = useQuery({
    queryKey: ["task-assessment-bank", bankId, "questions", moduleFilter, "all"],
    queryFn: () =>
      taskAssessmentsApi.listBankQuestions(bankId, { module_name: moduleFilter || undefined, size: 1000 }),
    enabled: !!bankId,
  });

  const isCustomAccountFilter = accountTypeFilter.startsWith(CUSTOM_PREFIX);
  const selectedAccountId = accountTypeFilter && !isCustomAccountFilter ? Number(accountTypeFilter) : null;
  const selectedCustomType = isCustomAccountFilter ? accountTypeFilter.slice(CUSTOM_PREFIX.length) : null;

  const { data: trainees } = useQuery({
    queryKey: ["hrms-users", "team-member", traineeSearch, selectedAccountId],
    queryFn: () =>
      usersApi.listUsers({
        role: ROLES.TEAM_MEMBER,
        size: 50,
        search: traineeSearch || undefined,
        account_id: selectedAccountId || undefined,
      }),
    enabled: canAssignTrainees && !isLinkedToTraining,
  });

  const { data: workLocations } = useQuery({
    queryKey: ["work-locations"],
    queryFn: usersApi.listWorkLocations,
    enabled: canAssignTrainees && !isLinkedToTraining,
  });

  const addAllAtLocationMutation = useMutation({
    mutationFn: () => usersApi.listUsers({ role: ROLES.TEAM_MEMBER, size: 1000, work_location: assignLocation }),
    onSuccess: (result) => {
      const ids = result?.content?.map((u) => u.id) || [];
      setForm((f) => ({ ...f, trainee_ids: Array.from(new Set([...f.trainee_ids, ...ids])) }));
    },
    onError: (err) => setError(err.response?.data?.message || "Could not add employees at this location."),
  });

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // The Account Type filter drives BOTH which Question Banks show below (via
  // account_id/custom_account_type) AND, when a real KMS account is chosen (not a
  // one-off "Other" custom label - no employee is ever tagged with a custom string),
  // which Trainees show in the assignment picker (via their own kms_account_id).
  const customAccountTypes = Array.from(new Set((banks?.content || []).map((b) => b.custom_account_type).filter(Boolean))).sort();
  const filteredBanks = (banks?.content || []).filter((b) => {
    if (!accountTypeFilter) return true;
    if (isCustomAccountFilter) return b.custom_account_type === selectedCustomType;
    return b.account_id === selectedAccountId;
  });

  function toggleQuestion(id) {
    setForm((f) => ({
      ...f,
      question_ids: f.question_ids.includes(id)
        ? f.question_ids.filter((q) => q !== id)
        : [...f.question_ids, id],
    }));
  }

  function toggleTrainee(id) {
    setForm((f) => ({
      ...f,
      trainee_ids: f.trainee_ids.includes(id) ? f.trainee_ids.filter((t) => t !== id) : [...f.trainee_ids, id],
    }));
  }

  const visibleTraineeIds = trainees?.content?.map((u) => u.id) || [];
  const allVisibleTraineesSelected =
    visibleTraineeIds.length > 0 && visibleTraineeIds.every((id) => form.trainee_ids.includes(id));

  function toggleSelectAllTrainees() {
    setForm((f) => ({
      ...f,
      trainee_ids: allVisibleTraineesSelected
        ? f.trainee_ids.filter((id) => !visibleTraineeIds.includes(id))
        : Array.from(new Set([...f.trainee_ids, ...visibleTraineeIds])),
    }));
  }

  const selectedTotalMarks = (bankQuestions?.content || [])
    .filter((q) => form.question_ids.includes(q.id))
    .reduce((sum, q) => sum + q.marks, 0);

  const isRandomMode = form.question_mode === "RANDOM";
  const activeBankQuestionCount = (bankQuestions?.content || []).filter((q) => q.is_active).length;
  const canSubmitQuestions = isRandomMode ? !!form.random_question_count : form.question_ids.length > 0;

  const saveMutation = useMutation({
    mutationFn: () =>
      taskAssessmentsApi.createTask({
        title: form.title,
        description: form.description || null,
        training_id: isLinkedToTraining ? Number(trainingId) : null,
        time_limit_minutes: Number(form.time_limit_minutes),
        pass_percentage: Number(form.pass_percentage),
        max_attempts: Number(form.max_attempts),
        difficulty_level: form.difficulty_level || null,
        skill_name: form.skill_name || null,
        skill_category: form.skill_category || null,
        question_mode: form.question_mode,
        question_ids: isRandomMode ? [] : form.question_ids,
        source_bank_id: isRandomMode ? Number(bankId) : null,
        source_module_name: isRandomMode ? moduleFilter || null : null,
        random_question_count: isRandomMode ? form.random_question_count : null,
        trainee_ids: isLinkedToTraining ? form.trainee_ids : canAssignTrainees ? form.trainee_ids : [],
      }),
    onSuccess: (created) =>
      navigate(isLinkedToTraining ? `/hrms/training/${trainingId}` : `/hrms/task-assessments/${created.id}`),
    onError: (err) => setError(err.response?.data?.message || "Could not create this task."),
  });

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    saveMutation.mutate();
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h4 className="mb-3">{isLinkedToTraining ? "Give HR Assessment" : "New Task Assessment"}</h4>
      <div className="card shadow-sm">
        <div className="card-body">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input className="form-control" required value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={2}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label">Time Limit (minutes)</label>
                <input
                  type="number"
                  min={1}
                  className="form-control"
                  required
                  value={form.time_limit_minutes}
                  onChange={(e) => set("time_limit_minutes", e.target.value)}
                />
                <div className="form-text">Auto-submits when this runs out.</div>
              </div>
              <div className="col-md-4">
                <label className="form-label">Passing Percentage</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  className="form-control"
                  required
                  value={form.pass_percentage}
                  onChange={(e) => set("pass_percentage", e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Max Attempts</label>
                <input
                  type="number"
                  min={1}
                  className="form-control"
                  required
                  value={form.max_attempts}
                  onChange={(e) => set("max_attempts", e.target.value)}
                />
                <div className="form-text">Retries allowed before HR must reassign the task.</div>
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label">Difficulty Level</label>
                <select className="form-select" value={form.difficulty_level} onChange={(e) => set("difficulty_level", e.target.value)}>
                  <option value="">Not set</option>
                  {DIFFICULTY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {DIFFICULTY_LABELS[level]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">Skill</label>
                <input className="form-control" value={form.skill_name} onChange={(e) => set("skill_name", e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Skill Category</label>
                <input className="form-control" value={form.skill_category} onChange={(e) => set("skill_category", e.target.value)} />
              </div>
              {form.skill_name && (
                <div className="col-12">
                  <div className="form-text">
                    A trainee who passes this task will have "{form.skill_name}" automatically logged (or upgraded) on their
                    Skills profile, rated per the difficulty level above.
                  </div>
                </div>
              )}
            </div>

            <hr />
            <h6>Questions</h6>
            <div className="btn-group mb-3" role="group">
              <input
                type="radio"
                className="btn-check"
                name="question-mode"
                id="question-mode-manual"
                checked={form.question_mode === "MANUAL"}
                onChange={() => setForm((f) => ({ ...f, question_mode: "MANUAL", random_question_count: null }))}
              />
              <label className="btn btn-outline-secondary btn-sm" htmlFor="question-mode-manual">
                Pick Questions Manually
              </label>

              <input
                type="radio"
                className="btn-check"
                name="question-mode"
                id="question-mode-random"
                checked={form.question_mode === "RANDOM"}
                onChange={() => setForm((f) => ({ ...f, question_mode: "RANDOM", question_ids: [] }))}
              />
              <label className="btn btn-outline-secondary btn-sm" htmlFor="question-mode-random">
                Random Draw from a Bank
              </label>
            </div>
            {isRandomMode && (
              <p className="text-muted small mb-3">
                Each trainee independently gets their own random set of questions drawn from the bank below - useful
                for large banks (100+ questions) where hand-picking isn't practical, and it reduces copying between
                trainees since no two trainees see the exact same set.
              </p>
            )}
            <div className="row g-3 mb-3">
              <div className={bankId ? "col-md-4" : "col-md-6"}>
                <label className="form-label">Account Type</label>
                <select
                  className="form-select"
                  value={accountTypeFilter}
                  onChange={(e) => {
                    setAccountTypeFilter(e.target.value);
                    setBankId("");
                    setModuleFilter("");
                  }}
                >
                  <option value="">All Account Types</option>
                  {kmsAccounts?.map((a) => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.accountName}
                    </option>
                  ))}
                  {customAccountTypes.map((name) => (
                    <option key={name} value={`${CUSTOM_PREFIX}${name}`}>
                      {name} (Other)
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  Narrows the Question Bank list below to this account type
                  {canAssignTrainees && !isLinkedToTraining && !isCustomAccountFilter
                    ? " - and the Trainee list to trainees under that account."
                    : "."}
                </div>
              </div>
              <div className={bankId ? "col-md-4" : "col-md-6"}>
                <label className="form-label">Question Bank</label>
                <select
                  className="form-select"
                  value={bankId}
                  onChange={(e) => {
                    setBankId(e.target.value);
                    setModuleFilter("");
                  }}
                >
                  <option value="">Select a bank</option>
                  {filteredBanks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.question_count})
                    </option>
                  ))}
                </select>
              </div>
              {bankId && (
                <div className="col-md-4">
                  <label className="form-label">Module</label>
                  <select className="form-select" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
                    <option value="">All modules</option>
                    {moduleNames?.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {bankId && !isRandomMode && (
              <div className="mb-3">
                <div className="border rounded p-2" style={{ maxHeight: 260, overflowY: "auto" }}>
                  {bankQuestions?.content
                    ?.filter((q) => q.is_active)
                    .map((q) => (
                      <div className="form-check" key={q.id}>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id={`question-${q.id}`}
                          checked={form.question_ids.includes(q.id)}
                          onChange={() => toggleQuestion(q.id)}
                        />
                        <label className="form-check-label" htmlFor={`question-${q.id}`}>
                          <span className="badge bg-light text-dark border me-2">{q.question_type.replace(/_/g, " ")}</span>
                          {q.question_text}
                          <span className="text-muted ms-2">({q.marks} mark{q.marks === 1 ? "" : "s"})</span>
                        </label>
                      </div>
                    ))}
                  {bankQuestions?.content?.length === 0 && <p className="text-muted small mb-0">No questions in this bank.</p>}
                </div>
                <div className="form-text">
                  {form.question_ids.length} question(s) selected, {selectedTotalMarks} total mark(s).
                </div>
              </div>
            )}

            {bankId && isRandomMode && (
              <div className="mb-3">
                <label className="form-label d-block">Random Draw Size</label>
                <div className="btn-group" role="group">
                  {RANDOM_COUNT_OPTIONS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      className={`btn btn-sm ${form.random_question_count === count ? "btn-primary" : "btn-outline-primary"}`}
                      disabled={count > activeBankQuestionCount}
                      onClick={() => set("random_question_count", count)}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <div className="form-text">
                  {activeBankQuestionCount} active question(s) available in this bank
                  {moduleFilter ? ` (module: ${moduleFilter})` : ""}. Each trainee gets their own independent draw of{" "}
                  {form.random_question_count || "N"} question(s) when they start the assessment.
                </div>
              </div>
            )}
            {!bankId && isRandomMode && (
              <p className="text-muted small mb-3">Select a Question Bank above to choose a random draw size.</p>
            )}

            {isLinkedToTraining ? (
              <div className="alert alert-info py-2 mb-3">
                This is the HR assessment for <strong>{linkedTraining?.topic || "this training"}</strong> - it will be
                assigned only to the trainee it was opened for.
              </div>
            ) : canAssignTrainees ? (
              <>
                <hr />
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="mb-0">Assign Trainees</h6>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={visibleTraineeIds.length === 0}
                    onClick={toggleSelectAllTrainees}
                  >
                    {allVisibleTraineesSelected ? "Clear All" : "Select All"}
                  </button>
                </div>
                <div className="mb-3 d-flex gap-2 align-items-end mt-2">
                  <div className="flex-grow-1">
                    <label className="form-label small mb-1">Add all employees at a work location</label>
                    <select className="form-select form-select-sm" value={assignLocation} onChange={(e) => setAssignLocation(e.target.value)}>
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
                    disabled={!assignLocation || addAllAtLocationMutation.isPending}
                    onClick={() => addAllAtLocationMutation.mutate()}
                  >
                    {addAllAtLocationMutation.isPending ? "Adding..." : "Add All"}
                  </button>
                </div>
                <div className="mb-3">
                  <input
                    className="form-control form-control-sm mb-2 mt-2"
                    placeholder="Search trainees by name..."
                    value={traineeSearch}
                    onChange={(e) => setTraineeSearch(e.target.value)}
                  />
                  <div className="border rounded p-2" style={{ maxHeight: 200, overflowY: "auto" }}>
                    {trainees?.content?.map((u) => (
                      <div className="form-check" key={u.id}>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id={`trainee-${u.id}`}
                          checked={form.trainee_ids.includes(u.id)}
                          onChange={() => toggleTrainee(u.id)}
                        />
                        <label className="form-check-label" htmlFor={`trainee-${u.id}`}>
                          {u.name}
                        </label>
                      </div>
                    ))}
                    {trainees?.content?.length === 0 && <p className="text-muted small mb-0">No matching trainees.</p>}
                  </div>
                  <div className="form-text">
                    {form.trainee_ids.length} trainee(s) selected. You can also assign trainees later from the task's
                    Manage page.
                  </div>
                </div>
              </>
            ) : (
              <div className="alert alert-secondary py-2 mb-3">
                Only HR/Admin can assign trainees to a task. Once you create this task, ask HR to assign it to trainees.
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={saveMutation.isPending || !canSubmitQuestions}>
              {saveMutation.isPending ? "Creating..." : "Create Task"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
