import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as certificatesApi from "../api/certificates";
import * as taskAssessmentsApi from "../api/taskAssessments";

const ASSIGNEE_STATUS_BADGES = {
  NOT_STARTED: "bg-secondary",
  IN_PROGRESS: "bg-info text-dark",
  SUBMITTED: "bg-success",
  AUTO_SUBMITTED: "bg-warning text-dark",
};

// The HR/question-bank counterpart to TrainingAssessmentRow, shown instead of it when
// training.assessment_given_by === "HR". One row per trainee, mirroring the same
// per-trainee "give it / view its result / issue certificate" shape as the Trainer flow.
//
// HR/Admin see full detail via `tasksForTraining` (GET /tasks/by-training, which only
// they can call). A Trainee viewing their own row instead gets `myOwnTaskItem` - the
// matching item from their own regular task list (which every Team Member can call) -
// so they see their own status without needing manager access.
export default function HrTaskAssessmentRow({
  training,
  trainee,
  tasksForTraining,
  certificate,
  isAdminOrHr,
  currentUserId,
  myOwnTaskItem,
}) {
  const queryClient = useQueryClient();

  const [issuing, setIssuing] = useState(false);
  const [recipientName, setRecipientName] = useState(trainee.name);
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [issueError, setIssueError] = useState(null);

  const managedTask = tasksForTraining?.find((t) => t.assignees.some((a) => a.trainee_id === trainee.id));
  const managedAssignee = managedTask?.assignees.find((a) => a.trainee_id === trainee.id);

  const isOwnRow = trainee.id === currentUserId;
  const ownAssignee = isOwnRow ? myOwnTaskItem?.my_assignee : null;

  const status = managedAssignee?.status || ownAssignee?.status;
  const percentage = managedAssignee?.percentage ?? ownAssignee?.percentage ?? null;
  const passed = managedAssignee?.passed ?? ownAssignee?.passed ?? null;
  const marksObtained = managedAssignee?.marks_obtained;
  const totalMarks = managedAssignee?.total_marks;
  const attemptNumber = managedAssignee?.attempt_number ?? ownAssignee?.attempt_number;
  const maxAttempts = managedAssignee?.max_attempts ?? ownAssignee?.max_attempts;
  const lockedOut = managedAssignee?.locked_out ?? ownAssignee?.locked_out ?? false;
  const taskId = managedTask?.id ?? myOwnTaskItem?.id;
  const hasAssignee = !!status;
  const isCompleted = training.status === "COMPLETED";

  const [reassignError, setReassignError] = useState(null);
  const reassignMutation = useMutation({
    mutationFn: () => taskAssessmentsApi.reassignTask(taskId, trainee.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["training", training.id, "hr-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["task-assessments"] });
    },
    onError: (err) => setReassignError(err.response?.data?.detail || "Could not reassign this trainee."),
  });

  const issueMutation = useMutation({
    mutationFn: () => certificatesApi.issueCertificate(training.id, trainee.id, recipientName, issueDate),
    onSuccess: () => {
      setIssuing(false);
      queryClient.invalidateQueries({ queryKey: ["training", training.id, "certificates"] });
    },
    onError: (err) => setIssueError(err.response?.data?.detail || "Could not issue the certificate."),
  });

  const canIssueCertificate = isAdminOrHr && isCompleted && passed === true && !certificate;

  return (
    <div className="border rounded p-3 mb-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <strong>{trainee.name}</strong>
        {hasAssignee && <span className={`badge ${ASSIGNEE_STATUS_BADGES[status] || "bg-secondary"}`}>{status.replace(/_/g, " ")}</span>}
      </div>

      {!hasAssignee && !isCompleted && (
        <p className="text-muted small mb-0">HR can give this assessment once the training is marked completed.</p>
      )}

      {!hasAssignee && isCompleted && isAdminOrHr && (
        <Link
          className="btn btn-sm btn-outline-primary"
          to={`/hrms/task-assessments/new?training_id=${training.id}&trainee_id=${trainee.id}`}
        >
          Give Task Assessment
        </Link>
      )}

      {!hasAssignee && isCompleted && !isAdminOrHr && (
        <p className="text-muted small mb-0">HR has not given this assessment yet.</p>
      )}

      {hasAssignee && (
        <div>
          {percentage != null && (
            <p className="mb-1">
              <strong>Score:</strong> {marksObtained != null && totalMarks != null ? `${marksObtained} / ${totalMarks} ` : ""}
              ({percentage}%)
            </p>
          )}
          {passed != null && (
            <span className={`badge ${passed ? "bg-success" : "bg-danger"} me-2`}>{passed ? "Passed" : "Failed"}</span>
          )}
          {attemptNumber != null && (
            <span className="text-muted small">
              Attempt {attemptNumber} of {maxAttempts}
            </span>
          )}

          {lockedOut && (
            <div className="alert alert-warning py-2 mt-2 mb-0">
              Failed all {maxAttempts} attempts.
              {isAdminOrHr && taskId ? (
                <>
                  {" "}
                  {reassignError && <div className="text-danger small mb-1">{reassignError}</div>}
                  <button
                    className="btn btn-sm btn-outline-warning ms-1"
                    disabled={reassignMutation.isPending}
                    onClick={() => {
                      setReassignError(null);
                      reassignMutation.mutate();
                    }}
                  >
                    {reassignMutation.isPending ? "Reassigning..." : "Reassign"}
                  </button>
                </>
              ) : (
                " HR can reassign this task to give another chance."
              )}
            </div>
          )}
          {isAdminOrHr && taskId && (
            <Link className="btn btn-sm btn-outline-secondary mt-2 me-2" to={`/hrms/task-assessments/${taskId}/report`}>
              View Report
            </Link>
          )}
          {isOwnRow && taskId && (
            <Link className="btn btn-sm btn-outline-secondary mt-2" to={`/hrms/task-assessments/${taskId}/take`}>
              View My Result
            </Link>
          )}

          {certificate && (
            <div className="border-top pt-2 mt-2">
              <a href={certificate.file_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-success">
                <i className="bi bi-award me-1" />
                View / Download Certificate
              </a>
            </div>
          )}

          {canIssueCertificate && (
            <div className="border-top pt-2 mt-2">
              {!issuing ? (
                <button className="btn btn-sm btn-outline-success" onClick={() => setIssuing(true)}>
                  Issue Certificate
                </button>
              ) : (
                <div>
                  {issueError && <div className="alert alert-danger py-2">{issueError}</div>}
                  <div className="row g-2">
                    <div className="col-md-6">
                      <label className="form-label small mb-0">Recipient Name</label>
                      <input
                        className="form-control form-control-sm"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small mb-0">Date</label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={issueDate}
                        onChange={(e) => setIssueDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-success mt-2 me-2"
                    disabled={issueMutation.isPending || !recipientName.trim()}
                    onClick={() => {
                      setIssueError(null);
                      issueMutation.mutate();
                    }}
                  >
                    {issueMutation.isPending ? "Issuing..." : "Confirm Issue"}
                  </button>
                  <button className="btn btn-sm btn-secondary mt-2" onClick={() => setIssuing(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
