import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import PageSpinner from "../../components/PageSpinner";
import { parseUtc } from "../../utils/dates";

const ASSIGNEE_STATUS_BADGES = {
  NOT_STARTED: "bg-secondary",
  IN_PROGRESS: "bg-info text-dark",
  SUBMITTED: "bg-success",
  AUTO_SUBMITTED: "bg-warning text-dark",
};

function StatTile({ label, value }) {
  return (
    <div className="col-6 col-md-2">
      <div className="border rounded p-2 text-center h-100">
        <div className="fs-4 fw-semibold">{value}</div>
        <div className="text-muted small">{label}</div>
      </div>
    </div>
  );
}

export default function TaskAssessmentReport() {
  const { taskId } = useParams();

  const { data: report, isLoading, error } = useQuery({
    queryKey: ["task-assessment-report", taskId],
    queryFn: () => taskAssessmentsApi.getReport(taskId),
  });

  if (isLoading) return <PageSpinner />;
  if (error) {
    return (
      <div className="alert alert-secondary">
        You don't manage this task's report.{" "}
        <Link to="/hrms/task-assessments">Back to Task Assessments</Link>.
      </div>
    );
  }
  if (!report) return null;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h4 className="mb-1">{report.title} - Report</h4>
          <span className="text-muted small">Passing percentage: {report.pass_percentage}%</span>
        </div>
        <Link className="btn btn-sm btn-outline-secondary" to={`/hrms/task-assessments/${taskId}`}>
          Back to Task
        </Link>
      </div>

      <div className="row g-2 mb-3">
        <StatTile label="Assignees" value={report.assignee_count} />
        <StatTile label="Not Started" value={report.not_started_count} />
        <StatTile label="In Progress" value={report.in_progress_count} />
        <StatTile label="Submitted" value={report.submitted_count} />
        <StatTile label="Passed" value={report.pass_count} />
        <StatTile label="Avg %" value={report.average_percentage != null ? `${report.average_percentage}%` : "-"} />
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Trainee</th>
                <th>Status</th>
                <th>Started</th>
                <th>Submitted</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.assignee_id}>
                  <td>{row.trainee_name}</td>
                  <td>
                    <span className={`badge ${ASSIGNEE_STATUS_BADGES[row.status] || "bg-secondary"}`}>
                      {row.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td>{row.started_at ? parseUtc(row.started_at).toLocaleString() : "-"}</td>
                  <td>{row.submitted_at ? parseUtc(row.submitted_at).toLocaleString() : "-"}</td>
                  <td>{row.marks_obtained != null ? `${row.marks_obtained} / ${row.total_marks}` : "-"}</td>
                  <td>{row.percentage != null ? `${row.percentage}%` : "-"}</td>
                  <td>
                    {row.passed == null ? (
                      "-"
                    ) : row.passed ? (
                      <span className="badge bg-success">Passed</span>
                    ) : (
                      <span className="badge bg-danger">Failed</span>
                    )}
                  </td>
                </tr>
              ))}
              {report.rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-3">
                    No trainees assigned yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
}
