import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as certificatesApi from "../api/certificates";
import * as trainingApi from "../api/training";

const ASSESSMENT_BADGES = {
  PENDING: "bg-secondary",
  IN_PROGRESS: "bg-info text-dark",
  READY_FOR_REVIEW: "bg-warning text-dark",
  SUCCESS: "bg-success",
  FAILURE: "bg-danger",
};

const SUBMISSION_STATUSES = ["PENDING", "IN_PROGRESS", "READY_FOR_REVIEW"];

const TERMINAL_STATUSES = ["SUCCESS", "FAILURE"];

export default function TrainingAssessmentRow({
  training,
  trainee,
  assessment,
  certificate,
  currentUser,
  isTrainer,
  isAdminOrHr,
  isBuHead,
}) {
  const queryClient = useQueryClient();
  const trainingId = training.id;

  const [giving, setGiving] = useState(false);
  const [giveDescription, setGiveDescription] = useState("");
  const [giveDoc, setGiveDoc] = useState(null);
  const [giveError, setGiveError] = useState(null);

  const [githubUrl, setGithubUrl] = useState(assessment?.github_repo_url || "");
  const [submissionError, setSubmissionError] = useState(null);

  const [reviewMarks, setReviewMarks] = useState("");
  const [reviewError, setReviewError] = useState(null);

  const [issuing, setIssuing] = useState(false);
  const [recipientName, setRecipientName] = useState(trainee.name);
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [issueError, setIssueError] = useState(null);

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["training", trainingId, "assessments"] });
    queryClient.invalidateQueries({ queryKey: ["training", trainingId, "certificates"] });
  }

  const giveMutation = useMutation({
    mutationFn: () => trainingApi.createAssessment(trainingId, trainee.id, giveDescription, giveDoc),
    onSuccess: () => {
      setGiving(false);
      setGiveDescription("");
      setGiveDoc(null);
      refresh();
    },
    onError: (err) => setGiveError(err.response?.data?.detail || "Could not give this assessment."),
  });

  const statusMutation = useMutation({
    mutationFn: (status) => trainingApi.updateAssessmentSubmission(trainingId, assessment.id, { status }),
    onSuccess: refresh,
    onError: (err) => setSubmissionError(err.response?.data?.detail || "Could not update status."),
  });

  const githubMutation = useMutation({
    mutationFn: () => trainingApi.updateAssessmentSubmission(trainingId, assessment.id, { github_repo_url: githubUrl }),
    onSuccess: refresh,
    onError: (err) => setSubmissionError(err.response?.data?.detail || "Could not save the repo link."),
  });

  const screenshotsMutation = useMutation({
    mutationFn: (files) => trainingApi.addAssessmentScreenshots(trainingId, assessment.id, files),
    onSuccess: refresh,
    onError: (err) => setSubmissionError(err.response?.data?.detail || "Could not upload screenshots."),
  });

  const deleteScreenshotMutation = useMutation({
    mutationFn: (screenshotId) => trainingApi.deleteAssessmentScreenshot(trainingId, assessment.id, screenshotId),
    onSuccess: refresh,
  });

  const zipMutation = useMutation({
    mutationFn: (file) => trainingApi.uploadAssessmentZip(trainingId, assessment.id, file),
    onSuccess: refresh,
    onError: (err) => setSubmissionError(err.response?.data?.detail || "Could not upload the zip file."),
  });

  const reviewMutation = useMutation({
    mutationFn: (status) => trainingApi.reviewAssessment(trainingId, assessment.id, Number(reviewMarks), status),
    onSuccess: refresh,
    onError: (err) => setReviewError(err.response?.data?.detail || "Could not submit the review."),
  });

  const issueMutation = useMutation({
    mutationFn: () => certificatesApi.issueCertificate(trainingId, trainee.id, recipientName, issueDate),
    onSuccess: () => {
      setIssuing(false);
      refresh();
    },
    onError: (err) => setIssueError(err.response?.data?.detail || "Could not issue the certificate."),
  });

  const isOwningTrainee = currentUser.id === trainee.id;
  const canEditSubmission = isOwningTrainee && assessment && !TERMINAL_STATUSES.includes(assessment.status);
  const canReview = isTrainer && assessment?.status === "READY_FOR_REVIEW";
  const canIssueCertificate =
    isAdminOrHr && training.status === "COMPLETED" && assessment?.status === "SUCCESS" && !certificate;

  return (
    <div className="border rounded p-3 mb-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <strong>{trainee.name}</strong>
        {assessment && (
          <span className={`badge ${ASSESSMENT_BADGES[assessment.status] || "bg-secondary"}`}>
            {assessment.status.replace(/_/g, " ")}
          </span>
        )}
      </div>

      {!assessment && isTrainer && (
        <div>
          {!giving ? (
            <button className="btn btn-sm btn-outline-primary" onClick={() => setGiving(true)}>
              Give Assessment
            </button>
          ) : (
            <div>
              {giveError && <div className="alert alert-danger py-2">{giveError}</div>}
              <div className="mb-2">
                <textarea
                  className="form-control form-control-sm"
                  rows={2}
                  placeholder="Assessment description"
                  value={giveDescription}
                  onChange={(e) => setGiveDescription(e.target.value)}
                />
              </div>
              <div className="mb-2">
                <input
                  type="file"
                  className="form-control form-control-sm"
                  onChange={(e) => setGiveDoc(e.target.files[0] || null)}
                />
                <div className="form-text">Optional assessment detail document.</div>
              </div>
              <button
                className="btn btn-sm btn-primary me-2"
                disabled={giveMutation.isPending || !giveDescription.trim()}
                onClick={() => {
                  setGiveError(null);
                  giveMutation.mutate();
                }}
              >
                {giveMutation.isPending ? "Saving..." : "Save"}
              </button>
              <button className="btn btn-sm btn-secondary" onClick={() => setGiving(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {!assessment && !isTrainer && <p className="text-muted small mb-0">No assessment given yet.</p>}

      {assessment && (
        <div>
          <p className="mb-2">{assessment.description}</p>
          {assessment.detail_document_url && (
            <p className="mb-2">
              <a href={assessment.detail_document_url} target="_blank" rel="noreferrer">
                <i className="bi bi-file-earmark-arrow-down me-1" />
                Assessment Document
              </a>
            </p>
          )}

          {(isOwningTrainee || isTrainer || isAdminOrHr || isBuHead) && (
            <div className="row g-2 mb-2">
              <div className="col-md-6">
                <label className="form-label small mb-0">GitHub Repo Link</label>
                {isOwningTrainee ? (
                  <div className="input-group input-group-sm">
                    <input
                      className="form-control"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      disabled={!canEditSubmission}
                    />
                    {canEditSubmission && (
                      <button
                        className="btn btn-outline-secondary"
                        disabled={githubMutation.isPending}
                        onClick={() => githubMutation.mutate()}
                      >
                        Save
                      </button>
                    )}
                  </div>
                ) : assessment.github_repo_url ? (
                  <div>
                    <a href={assessment.github_repo_url} target="_blank" rel="noreferrer">
                      {assessment.github_repo_url}
                    </a>
                  </div>
                ) : (
                  <div className="text-muted small">-</div>
                )}
              </div>
              <div className="col-md-6">
                <label className="form-label small mb-0">Project Zip</label>
                <div>
                  {assessment.project_zip_url && (
                    <a href={assessment.project_zip_url} target="_blank" rel="noreferrer" className="me-2">
                      Download
                    </a>
                  )}
                  {canEditSubmission && (
                    <input
                      type="file"
                      className="form-control form-control-sm mt-1"
                      onChange={(e) => e.target.files[0] && zipMutation.mutate(e.target.files[0])}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mb-2">
            <label className="form-label small mb-0">Screenshots</label>
            <div className="d-flex flex-wrap gap-2 mb-1">
              {assessment.screenshots.map((s) => (
                <div key={s.id} className="position-relative">
                  <a href={s.file_url} target="_blank" rel="noreferrer">
                    <img
                      src={s.file_url}
                      alt="Screenshot"
                      style={{ width: 80, height: 80, objectFit: "cover" }}
                      className="rounded border"
                    />
                  </a>
                  {canEditSubmission && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger position-absolute top-0 end-0 p-0"
                      style={{ width: 20, height: 20, lineHeight: "10px" }}
                      onClick={() => deleteScreenshotMutation.mutate(s.id)}
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
              {assessment.screenshots.length === 0 && <span className="text-muted small">None yet</span>}
            </div>
            {canEditSubmission && (
              <input
                type="file"
                multiple
                className="form-control form-control-sm"
                onChange={(e) => e.target.files.length > 0 && screenshotsMutation.mutate(Array.from(e.target.files))}
              />
            )}
          </div>

          {submissionError && <div className="alert alert-danger py-2">{submissionError}</div>}

          {canEditSubmission && (
            <div className="mb-2">
              <label className="form-label small mb-0">My Status</label>
              <select
                className="form-select form-select-sm"
                value={assessment.status}
                disabled={statusMutation.isPending}
                onChange={(e) => {
                  setSubmissionError(null);
                  statusMutation.mutate(e.target.value);
                }}
              >
                {SUBMISSION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          )}

          {assessment.marks !== null && assessment.marks !== undefined && (
            <p className="mb-2">
              <strong>Marks:</strong> {assessment.marks} / 100
            </p>
          )}

          {canReview && (
            <div className="border-top pt-2">
              {reviewError && <div className="alert alert-danger py-2">{reviewError}</div>}
              <div className="row g-2 align-items-end">
                <div className="col-md-3">
                  <label className="form-label small mb-0">Marks (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="form-control form-control-sm"
                    value={reviewMarks}
                    onChange={(e) => setReviewMarks(e.target.value)}
                  />
                </div>
                <div className="col-md-9">
                  <button
                    className="btn btn-sm btn-success me-2"
                    disabled={reviewMutation.isPending || reviewMarks === ""}
                    onClick={() => {
                      setReviewError(null);
                      reviewMutation.mutate("SUCCESS");
                    }}
                  >
                    Mark Success
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    disabled={reviewMutation.isPending || reviewMarks === ""}
                    onClick={() => {
                      setReviewError(null);
                      reviewMutation.mutate("FAILURE");
                    }}
                  >
                    Mark Failure
                  </button>
                </div>
              </div>
            </div>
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
