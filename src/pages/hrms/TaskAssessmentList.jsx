import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";
import { ROLES, useAuth } from "../../context/AuthContext";

const TASK_STATUS_BADGES = {
  OPEN: "bg-primary",
  CLOSED: "bg-secondary",
};

const ASSIGNEE_STATUS_BADGES = {
  NOT_STARTED: "bg-secondary",
  IN_PROGRESS: "bg-info text-dark",
  SUBMITTED: "bg-success",
  AUTO_SUBMITTED: "bg-warning text-dark",
};

export default function TaskAssessmentList() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const isAdminOrHr = user.role === ROLES.ADMIN || user.role === ROLES.HR;

  const { data, isLoading } = useQuery({
    queryKey: ["task-assessments", page],
    queryFn: () => taskAssessmentsApi.listTasks({ page, size: 10 }),
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Task Assessments</h4>
        {isAdminOrHr && (
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-outline-secondary btn-sm" to="/hrms/task-assessments/banks">
              <i className="bi bi-collection me-1" />
              Question Banks
            </Link>
            <Link className="btn btn-primary btn-sm" to="/hrms/task-assessments/new">
              <i className="bi bi-plus-lg me-1" />
              New Task
            </Link>
          </div>
        )}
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
                    <th>Title</th>
                    <th>Time Limit</th>
                    <th>Pass %</th>
                    <th>Created By</th>
                    <th>Status</th>
                    <th>Assignees</th>
                    <th>My Result</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((t) => {
                    const canManage = isAdminOrHr || t.created_by === user.id;
                    return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{t.time_limit_minutes} min</td>
                      <td>{t.pass_percentage}%</td>
                      <td>{t.created_by_name}</td>
                      <td>
                        <span className={`badge ${TASK_STATUS_BADGES[t.status] || "bg-secondary"}`}>{t.status}</span>
                      </td>
                      <td>
                        {t.submitted_count}/{t.assignee_count} submitted
                      </td>
                      <td>
                        {t.my_assignee ? (
                          <span className={`badge ${ASSIGNEE_STATUS_BADGES[t.my_assignee.status] || "bg-secondary"}`}>
                            {t.my_assignee.status.replace(/_/g, " ")}
                            {t.my_assignee.percentage != null && ` - ${t.my_assignee.percentage}%`}
                          </span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="text-end">
                        {t.my_assignee && (t.my_assignee.status === "NOT_STARTED" || t.my_assignee.status === "IN_PROGRESS") && (
                          <Link
                            className="btn btn-sm btn-success me-2"
                            to={`/hrms/task-assessments/${t.id}/take`}
                          >
                            {t.my_assignee.status === "IN_PROGRESS" ? "Resume" : "Open"}
                          </Link>
                        )}
                        {canManage && (
                          <>
                            <Link className="btn btn-sm btn-outline-primary me-2" to={`/hrms/task-assessments/${t.id}`}>
                              Manage
                            </Link>
                            <Link className="btn btn-sm btn-outline-secondary" to={`/hrms/task-assessments/${t.id}/report`}>
                              Report
                            </Link>
                          </>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                  {data?.content?.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center text-muted py-3">
                        No tasks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={data?.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
