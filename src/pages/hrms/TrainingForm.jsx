import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as accountsApi from "../../api/kmsAccounts";
import * as trainingApi from "../../api/training";
import * as usersApi from "../../api/users";
import { ROLES } from "../../context/AuthContext";

const EMPTY_FORM = {
  topic: "",
  description: "",
  account_id: "",
  trainer_id: "",
  trainee_ids: [],
  bu_head_id: "",
  start_date: "",
  end_date: "",
  has_assessment: false,
  assessment_given_by: "TRAINER",
};

export default function TrainingForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [traineeSearch, setTraineeSearch] = useState("");
  const [trainerQuery, setTrainerQuery] = useState("");
  const [trainerDropdownOpen, setTrainerDropdownOpen] = useState(false);
  const [error, setError] = useState(null);

  const { data: accounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });
  // Trainer options always come from the full Team Member list - the Trainer isn't
  // tied to an Account Type, only Trainees are narrowed by it (see `trainees` below).
  const { data: teamMembers } = useQuery({
    queryKey: ["hrms-users", "team-member"],
    queryFn: () => usersApi.listUsers({ role: ROLES.TEAM_MEMBER, size: 1000 }),
  });
  const { data: buHeads } = useQuery({
    queryKey: ["hrms-users", "bu-head"],
    queryFn: () => usersApi.listUsers({ role: ROLES.BU_HEAD, size: 1000 }),
  });

  const selectedAccountId = form.account_id ? Number(form.account_id) : null;
  const { data: trainees } = useQuery({
    queryKey: ["hrms-users", "team-member", "trainees", traineeSearch, selectedAccountId],
    queryFn: () =>
      usersApi.listUsers({
        role: ROLES.TEAM_MEMBER,
        size: 50,
        search: traineeSearch || undefined,
        account_id: selectedAccountId || undefined,
      }),
  });

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleTrainee(id) {
    setForm((f) => ({
      ...f,
      trainee_ids: f.trainee_ids.includes(id) ? f.trainee_ids.filter((t) => t !== id) : [...f.trainee_ids, id],
    }));
  }

  const visibleTraineeIds = (trainees?.content || [])
    .filter((u) => String(u.id) !== String(form.trainer_id))
    .map((u) => u.id);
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

  const saveMutation = useMutation({
    mutationFn: () =>
      trainingApi.createTraining({
        ...form,
        account_id: form.account_id ? Number(form.account_id) : null,
        trainer_id: Number(form.trainer_id),
        bu_head_id: Number(form.bu_head_id),
        assessment_given_by: form.has_assessment ? form.assessment_given_by : null,
      }),
    onSuccess: (created) => navigate(`/hrms/training/${created.id}`),
    onError: (err) => setError(err.response?.data?.message || "Could not create this training."),
  });

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!form.trainer_id) {
      setError("Please search for and select a Trainer.");
      return;
    }
    saveMutation.mutate();
  }

  const trainerOptions = (teamMembers?.content || []).filter((u) => !form.trainee_ids.includes(u.id));
  const filteredTrainerOptions = trainerQuery
    ? trainerOptions.filter((u) => u.name.toLowerCase().includes(trainerQuery.toLowerCase()))
    : trainerOptions;

  function handleTrainerQueryChange(value) {
    setTrainerQuery(value);
    setTrainerDropdownOpen(true);
    if (form.trainer_id) set("trainer_id", "");
  }

  function selectTrainer(u) {
    set("trainer_id", u.id);
    setTrainerQuery(u.name);
    setTrainerDropdownOpen(false);
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <h4 className="mb-3">New Training Program</h4>
      <div className="card shadow-sm">
        <div className="card-body">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Topic</label>
              <input
                className="form-control"
                required
                value={form.topic}
                onChange={(e) => set("topic", e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows={3}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Account Type</label>
                <select
                  className="form-select"
                  value={form.account_id}
                  onChange={(e) => set("account_id", e.target.value)}
                >
                  <option value="">None</option>
                  {accounts?.map((a) => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.accountName}
                    </option>
                  ))}
                </select>
                <div className="form-text">Narrows the Trainees list below to this account type.</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">BU Head (Approver)</label>
                <select
                  className="form-select"
                  required
                  value={form.bu_head_id}
                  onChange={(e) => set("bu_head_id", e.target.value)}
                >
                  <option value="">Select</option>
                  {buHeads?.content?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={form.start_date}
                  onChange={(e) => set("start_date", e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={form.end_date}
                  onChange={(e) => set("end_date", e.target.value)}
                />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">Trainer</label>
              <div className="position-relative">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search a Team Member by name..."
                  value={trainerQuery}
                  onChange={(e) => handleTrainerQueryChange(e.target.value)}
                  onFocus={() => setTrainerDropdownOpen(true)}
                  onBlur={() => setTrainerDropdownOpen(false)}
                />
                {trainerDropdownOpen && (
                  <div
                    className="dropdown-menu d-block w-100 shadow-sm"
                    style={{ maxHeight: 200, overflowY: "auto" }}
                  >
                    {filteredTrainerOptions.map((u) => (
                      <button
                        type="button"
                        key={u.id}
                        className={`dropdown-item ${String(u.id) === String(form.trainer_id) ? "active" : ""}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectTrainer(u)}
                      >
                        {u.name}
                      </button>
                    ))}
                    {filteredTrainerOptions.length === 0 && (
                      <span className="dropdown-item-text text-muted small">No matching Team Members.</span>
                    )}
                  </div>
                )}
              </div>
              <div className="form-text">Only Team Members can be a Trainer.</div>
            </div>
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center">
                <label className="form-label mb-0">Trainees</label>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={visibleTraineeIds.length === 0}
                  onClick={toggleSelectAllTrainees}
                >
                  {allVisibleTraineesSelected ? "Clear All" : "Select All"}
                </button>
              </div>
              <input
                className="form-control form-control-sm mb-2 mt-2"
                placeholder="Search trainees by name..."
                value={traineeSearch}
                onChange={(e) => setTraineeSearch(e.target.value)}
              />
              <div className="border rounded p-2" style={{ maxHeight: 200, overflowY: "auto" }}>
                {trainees?.content
                  ?.filter((u) => String(u.id) !== String(form.trainer_id))
                  .map((u) => (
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
                {trainees?.content?.length === 0 && (
                  <p className="text-muted small mb-0">No matching Team Members.</p>
                )}
              </div>
              <div className="form-text">
                {form.trainee_ids.length} trainee(s) selected. At least one Trainee is required. Showing up to 50
                matches - search by name to find more.
              </div>
            </div>
            <div className="mb-3 form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="hasAssessment"
                checked={form.has_assessment}
                onChange={(e) => set("has_assessment", e.target.checked)}
              />
              <label className="form-check-label" htmlFor="hasAssessment">
                Enable Assessment
              </label>
              <div className="form-text">
                If enabled, an assessment is given per Trainee - by the Trainer or by HR, depending on the option
                below.
              </div>
            </div>
            {form.has_assessment && (
              <div className="mb-3">
                <label className="form-label">Who gives the Assessment?</label>
                <select
                  className="form-select"
                  value={form.assessment_given_by}
                  onChange={(e) => set("assessment_given_by", e.target.value)}
                >
                  <option value="TRAINER">Trainer (project review - GitHub link, screenshots, marks)</option>
                  <option value="HR">HR (question-bank Task Assessment, given once the training is completed)</option>
                </select>
              </div>
            )}
            <button
              className="btn btn-primary"
              type="submit"
              disabled={saveMutation.isPending || form.trainee_ids.length === 0}
            >
              {saveMutation.isPending ? "Creating..." : "Create Training"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
