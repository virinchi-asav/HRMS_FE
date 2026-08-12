import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import * as certificatesApi from "../../api/certificates";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import * as trainingApi from "../../api/training";
import HrTaskAssessmentRow from "../../components/HrTaskAssessmentRow";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import TrainingAssessmentRow from "../../components/TrainingAssessmentRow";
import { ROLES, useAuth } from "../../context/AuthContext";

const STATUS_BADGES = {
  PENDING_APPROVAL: "bg-warning text-dark",
  APPROVED: "bg-primary",
  REJECTED: "bg-danger",
  COMPLETED: "bg-success",
};

const DAY_ENTRY_STATUSES = ["COMPLETED", "NOT_COMPLETED", "RESCHEDULED"];

const EMPTY_DAY_ENTRY = { entry_date: "", topic_covered: "", status: "COMPLETED" };

const MATERIAL_ICONS = { LINK: "bi-link-45deg", DOCUMENT: "bi-file-earmark-arrow-down" };

export default function TrainingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdminOrHr = user.role === ROLES.ADMIN || user.role === ROLES.HR;
  const queryClient = useQueryClient();

  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [dayEntry, setDayEntry] = useState(EMPTY_DAY_ENTRY);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(null);
  const [materialMode, setMaterialMode] = useState("link");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialLinkUrl, setMaterialLinkUrl] = useState("");
  const [materialFile, setMaterialFile] = useState(null);
  const [materialError, setMaterialError] = useState(null);
  const [recordingTitle, setRecordingTitle] = useState("");
  const [recordingLinkUrl, setRecordingLinkUrl] = useState("");
  const [recordingError, setRecordingError] = useState(null);

  const { data: training, isLoading } = useQuery({
    queryKey: ["training", id],
    queryFn: () => trainingApi.getTraining(id),
  });
  const { data: dayEntries } = useQuery({
    queryKey: ["training", id, "day-entries"],
    queryFn: () => trainingApi.listDayEntries(id),
    enabled: !!training,
  });
  const { data: comments } = useQuery({
    queryKey: ["training", id, "comments"],
    queryFn: () => trainingApi.listComments(id),
    enabled: !!training,
  });
  const { data: materials } = useQuery({
    queryKey: ["training", id, "materials"],
    queryFn: () => trainingApi.listMaterials(id),
    enabled: !!training,
  });
  const { data: assessments } = useQuery({
    queryKey: ["training", id, "assessments"],
    queryFn: () => trainingApi.listAssessments(id),
    enabled: !!training?.has_assessment && training?.assessment_given_by !== "HR",
  });
  const { data: tasksForTraining } = useQuery({
    queryKey: ["training", id, "hr-tasks"],
    queryFn: () => taskAssessmentsApi.listTasksForTraining(id),
    enabled: !!training?.has_assessment && training?.assessment_given_by === "HR" && isAdminOrHr,
  });
  // A Trainee can't call the by-training listing above (HR/Admin only) - fall back to
  // their own regular task list (which every Team Member can call) so they still see
  // their own row's status instead of a misleading "not given yet" message.
  const { data: myTasks } = useQuery({
    queryKey: ["task-assessments", "mine"],
    queryFn: () => taskAssessmentsApi.listTasks({ size: 100 }),
    enabled: !!training?.has_assessment && training?.assessment_given_by === "HR" && !isAdminOrHr,
  });
  const { data: certificates } = useQuery({
    queryKey: ["training", id, "certificates"],
    queryFn: () => certificatesApi.listCertificates(id),
    enabled: !!training,
  });
  const { data: recordings } = useQuery({
    queryKey: ["training", id, "recordings"],
    queryFn: () => trainingApi.listRecordings(id),
    enabled: !!training,
  });

  function refreshTraining() {
    queryClient.invalidateQueries({ queryKey: ["training", id] });
  }

  const approveMutation = useMutation({
    mutationFn: () => trainingApi.approveTraining(id),
    onSuccess: refreshTraining,
  });

  const rejectMutation = useMutation({
    mutationFn: () => trainingApi.rejectTraining(id, reason),
    onSuccess: () => {
      setRejecting(false);
      setReason("");
      refreshTraining();
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => trainingApi.completeTraining(id),
    onSuccess: refreshTraining,
  });

  const addDayEntryMutation = useMutation({
    mutationFn: () => trainingApi.addDayEntry(id, dayEntry),
    onSuccess: () => {
      setDayEntry(EMPTY_DAY_ENTRY);
      queryClient.invalidateQueries({ queryKey: ["training", id, "day-entries"] });
    },
    onError: (err) => setError(err.response?.data?.detail || "Could not add this entry."),
  });

  const addCommentMutation = useMutation({
    mutationFn: () => trainingApi.addComment(id, comment),
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["training", id, "comments"] });
    },
  });

  function resetMaterialForm() {
    setMaterialTitle("");
    setMaterialLinkUrl("");
    setMaterialFile(null);
  }

  const addMaterialMutation = useMutation({
    mutationFn: () =>
      materialMode === "link"
        ? trainingApi.addMaterialLink(id, materialTitle, materialLinkUrl)
        : trainingApi.uploadMaterialDocument(id, materialTitle, materialFile),
    onSuccess: () => {
      resetMaterialForm();
      queryClient.invalidateQueries({ queryKey: ["training", id, "materials"] });
    },
    onError: (err) => setMaterialError(err.response?.data?.detail || "Could not add this material."),
  });

  function resetRecordingForm() {
    setRecordingTitle("");
    setRecordingLinkUrl("");
  }

  const addRecordingMutation = useMutation({
    mutationFn: () => trainingApi.addRecording(id, recordingTitle, recordingLinkUrl),
    onSuccess: () => {
      resetRecordingForm();
      queryClient.invalidateQueries({ queryKey: ["training", id, "recordings"] });
    },
    onError: (err) => setRecordingError(err.response?.data?.detail || "Could not add this recording."),
  });

  const deleteRecordingMutation = useMutation({
    mutationFn: (recordingId) => trainingApi.deleteRecording(id, recordingId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["training", id, "recordings"] }),
  });

  if (isLoading) return <PageSpinner />;
  if (!training) return <p className="text-muted">Training not found.</p>;

  const isTrainer = training.trainers.some((t) => t.id === user.id);
  const canManageRecordings = isAdminOrHr || isTrainer;
  const isTrainee = training.trainees.some((t) => t.id === user.id);
  const isBuHead = training.bu_head_id === user.id;
  const canDiscuss = isTrainer || isTrainee;
  // Legacy trainings created before this field existed have no assessment_given_by -
  // treat that the same as the prior-only behavior, TRAINER.
  const assessmentGivenByHr = training.assessment_given_by === "HR";

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h4 className="mb-1">{training.topic}</h4>
          <span className={`badge ${STATUS_BADGES[training.status] || "bg-secondary"}`}>{training.status}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {isBuHead && training.status === "PENDING_APPROVAL" && (
            <>
              <button
                className="btn btn-success btn-sm"
                disabled={approveMutation.isPending}
                onClick={() => approveMutation.mutate()}
              >
                Approve
              </button>
              <button className="btn btn-outline-danger btn-sm" onClick={() => setRejecting(true)}>
                Reject
              </button>
            </>
          )}
          {isTrainer && training.status === "APPROVED" && (
            <button
              className="btn btn-outline-success btn-sm"
              disabled={completeMutation.isPending}
              onClick={() => completeMutation.mutate()}
            >
              Mark Completed
            </button>
          )}
        </div>
      </div>

      {training.status === "REJECTED" && training.rejection_reason && (
        <div className="alert alert-danger py-2">Rejected: {training.rejection_reason}</div>
      )}

      <div className="card shadow-sm mb-3">
        <div className="card-body row g-3">
          <div className="col-md-6">
            <div className="text-muted small">Description</div>
            <div>{training.description || "-"}</div>
          </div>
          <div className="col-md-6">
            <div className="text-muted small">Account Type</div>
            <div>{training.account || "-"}</div>
          </div>
          <div className="col-md-4">
            <div className="text-muted small">Trainer(s)</div>
            <div>{training.trainers.map((t) => t.name).join(", ")}</div>
          </div>
          <div className="col-md-4">
            <div className="text-muted small">BU Head</div>
            <div>{training.bu_head_name}</div>
          </div>
          <div className="col-md-4">
            <div className="text-muted small">Created By</div>
            <div>{training.created_by_name}</div>
          </div>
          <div className="col-md-6">
            <div className="text-muted small">Dates</div>
            <div>
              {training.start_date} &rarr; {training.end_date}
            </div>
          </div>
          <div className="col-md-6">
            <div className="text-muted small">Trainees</div>
            <div>{training.trainees.map((t) => t.name).join(", ")}</div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <h6 className="mb-3">Recordings</h6>
          {recordingError && <div className="alert alert-danger py-2">{recordingError}</div>}
          <ul className="list-unstyled mb-3">
            {recordings?.map((r) => (
              <li key={r.id} className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-camera-video" />
                <a href={r.link_url} target="_blank" rel="noreferrer">
                  {r.title || r.link_url}
                </a>
                <span className="text-muted small">
                  added by {r.added_by_name}
                  {r.created_at ? ` · ${new Date(r.created_at).toLocaleDateString()}` : ""}
                </span>
                {(isAdminOrHr || r.added_by === user.id) && (
                  <button
                    className="btn btn-sm btn-link text-danger p-0"
                    disabled={deleteRecordingMutation.isPending}
                    onClick={() => deleteRecordingMutation.mutate(r.id)}
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
            {recordings?.length === 0 && <p className="text-muted small mb-0">No recordings added yet.</p>}
          </ul>

          {canManageRecordings && (
            <div className="border-top pt-3">
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control form-control-sm"
                    placeholder="Title (e.g. Day 1 session)"
                    value={recordingTitle}
                    onChange={(e) => setRecordingTitle(e.target.value)}
                  />
                </div>
                <div className="col-md-5">
                  <input
                    className="form-control form-control-sm"
                    placeholder="SharePoint link..."
                    value={recordingLinkUrl}
                    onChange={(e) => setRecordingLinkUrl(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <button
                    className="btn btn-primary btn-sm w-100"
                    disabled={addRecordingMutation.isPending || !recordingLinkUrl.trim()}
                    onClick={() => {
                      setRecordingError(null);
                      addRecordingMutation.mutate();
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="form-text">Addable by HR/Admin or any of this training's Trainers.</div>
            </div>
          )}
        </div>
      </div>

      {training.status !== "PENDING_APPROVAL" && (
        <>
          {training.has_assessment && (
            <div className="card shadow-sm mb-3">
              <div className="card-body">
                <h6 className="mb-3">Assessments {assessmentGivenByHr && <span className="text-muted small">(given by HR)</span>}</h6>
                {training.trainees.map((trainee) =>
                  assessmentGivenByHr ? (
                    <HrTaskAssessmentRow
                      key={trainee.id}
                      training={training}
                      trainee={trainee}
                      tasksForTraining={tasksForTraining}
                      certificate={certificates?.find((c) => c.trainee_id === trainee.id)}
                      isAdminOrHr={isAdminOrHr}
                      currentUserId={user.id}
                      myOwnTaskItem={myTasks?.content?.find((t) => t.training_id === Number(id) && t.my_assignee)}
                    />
                  ) : (
                    <TrainingAssessmentRow
                      key={trainee.id}
                      training={training}
                      trainee={trainee}
                      assessment={assessments?.find((a) => a.trainee_id === trainee.id)}
                      certificate={certificates?.find((c) => c.trainee_id === trainee.id)}
                      currentUser={user}
                      isTrainer={isTrainer}
                      isAdminOrHr={isAdminOrHr}
                      isBuHead={isBuHead}
                    />
                  )
                )}
              </div>
            </div>
          )}

          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6 className="mb-3">Materials</h6>
              {materialError && <div className="alert alert-danger py-2">{materialError}</div>}
              <ul className="list-unstyled mb-3">
                {materials?.map((m) => (
                  <li key={m.id} className="d-flex align-items-center gap-2 mb-2">
                    <i className={`bi ${MATERIAL_ICONS[m.material_type] || "bi-file-earmark"}`} />
                    <a href={m.link_url || m.file_url} target="_blank" rel="noreferrer">
                      {m.title}
                    </a>
                    <span className="text-muted small">
                      added by {m.added_by_name}
                      {m.created_at ? ` · ${new Date(m.created_at).toLocaleDateString()}` : ""}
                    </span>
                  </li>
                ))}
                {materials?.length === 0 && <p className="text-muted small mb-0">No materials added yet.</p>}
              </ul>

              {isTrainer && (training.status === "APPROVED" || training.status === "COMPLETED") && (
                <div className="border-top pt-3">
                  <div className="btn-group btn-group-sm mb-2" role="group">
                    <button
                      type="button"
                      className={`btn ${materialMode === "link" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => {
                        setMaterialMode("link");
                        resetMaterialForm();
                      }}
                    >
                      Reference Link
                    </button>
                    <button
                      type="button"
                      className={`btn ${materialMode === "upload" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => {
                        setMaterialMode("upload");
                        resetMaterialForm();
                      }}
                    >
                      Upload Document
                    </button>
                  </div>
                  <div className="row g-2">
                    <div className="col-md-4">
                      <input
                        className="form-control form-control-sm"
                        placeholder="Title"
                        value={materialTitle}
                        onChange={(e) => setMaterialTitle(e.target.value)}
                      />
                    </div>
                    {materialMode === "link" ? (
                      <div className="col-md-5">
                        <input
                          className="form-control form-control-sm"
                          placeholder="https://..."
                          value={materialLinkUrl}
                          onChange={(e) => setMaterialLinkUrl(e.target.value)}
                        />
                      </div>
                    ) : (
                      <div className="col-md-5">
                        <input
                          type="file"
                          className="form-control form-control-sm"
                          onChange={(e) => setMaterialFile(e.target.files[0] || null)}
                        />
                      </div>
                    )}
                    <div className="col-md-3">
                      <button
                        className="btn btn-primary btn-sm w-100"
                        disabled={
                          addMaterialMutation.isPending ||
                          !materialTitle.trim() ||
                          (materialMode === "link" ? !materialLinkUrl.trim() : !materialFile)
                        }
                        onClick={() => {
                          setMaterialError(null);
                          addMaterialMutation.mutate();
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6 className="mb-3">Day-wise Progress</h6>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Topic Covered</th>
                    <th>Status</th>
                    <th>Logged By</th>
                  </tr>
                </thead>
                <tbody>
                  {dayEntries?.map((entry) => (
                    <tr key={entry.id}>
                      <td>{entry.entry_date}</td>
                      <td>{entry.topic_covered}</td>
                      <td>
                        <span className="badge bg-secondary">{entry.status}</span>
                      </td>
                      <td>{entry.created_by_name}</td>
                    </tr>
                  ))}
                  {dayEntries?.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-2">
                        No entries logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>

              {isTrainer && training.status === "APPROVED" && (
                <div className="row g-2 mt-2">
                  <div className="col-md-3">
                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={dayEntry.entry_date}
                      onChange={(e) => setDayEntry({ ...dayEntry, entry_date: e.target.value })}
                    />
                  </div>
                  <div className="col-md-5">
                    <input
                      className="form-control form-control-sm"
                      placeholder="Topic covered"
                      value={dayEntry.topic_covered}
                      onChange={(e) => setDayEntry({ ...dayEntry, topic_covered: e.target.value })}
                    />
                  </div>
                  <div className="col-md-2">
                    <select
                      className="form-select form-select-sm"
                      value={dayEntry.status}
                      onChange={(e) => setDayEntry({ ...dayEntry, status: e.target.value })}
                    >
                      {DAY_ENTRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-2">
                    <button
                      className="btn btn-primary btn-sm w-100"
                      disabled={
                        addDayEntryMutation.isPending || !dayEntry.entry_date || !dayEntry.topic_covered.trim()
                      }
                      onClick={() => {
                        setError(null);
                        addDayEntryMutation.mutate();
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h6 className="mb-3">Comments</h6>
              <div className="mb-3" style={{ maxHeight: 250, overflowY: "auto" }}>
                {comments?.map((c) => (
                  <div key={c.id} className="mb-2">
                    <div className="small text-muted">
                      <strong>{c.author_name}</strong> &middot; {new Date(c.created_at).toLocaleString()}
                    </div>
                    <div>{c.comment}</div>
                  </div>
                ))}
                {comments?.length === 0 && <p className="text-muted small mb-0">No comments yet.</p>}
              </div>

              {canDiscuss && (
                <div className="input-group">
                  <input
                    className="form-control"
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <button
                    className="btn btn-outline-primary"
                    disabled={addCommentMutation.isPending || !comment.trim()}
                    onClick={() => addCommentMutation.mutate()}
                  >
                    Post
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <Modal
        show={rejecting}
        title={`Reject "${training.topic}"`}
        onClose={() => setRejecting(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setRejecting(false)}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              disabled={rejectMutation.isPending}
              onClick={() => rejectMutation.mutate()}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Reject"}
            </button>
          </>
        }
      >
        <label className="form-label">Reason (optional)</label>
        <textarea className="form-control" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </div>
  );
}
