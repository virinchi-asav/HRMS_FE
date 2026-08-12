import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as trainingApi from "../../api/training";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";
import { ROLES, useAuth } from "../../context/AuthContext";

const STATUS_BADGES = {
  PENDING_APPROVAL: "bg-warning text-dark",
  APPROVED: "bg-primary",
  REJECTED: "bg-danger",
  COMPLETED: "bg-success",
};

export default function TrainingList() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const canCreate = user.role === ROLES.ADMIN || user.role === ROLES.HR;
  const isBuHead = user.role === ROLES.BU_HEAD;

  const { data, isLoading } = useQuery({
    queryKey: ["training", page],
    queryFn: () => trainingApi.listTrainings({ page, size: 10 }),
  });

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["training"] });
  }

  const approveMutation = useMutation({
    mutationFn: (id) => trainingApi.approveTraining(id),
    onSuccess: refresh,
  });

  const rejectMutation = useMutation({
    mutationFn: () => trainingApi.rejectTraining(rejecting.id, reason),
    onSuccess: () => {
      setRejecting(null);
      setReason("");
      refresh();
    },
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Training Programs</h4>
        {canCreate && (
          <Link className="btn btn-primary btn-sm" to="/hrms/training/new">
            <i className="bi bi-plus-lg me-1" />
            New Training
          </Link>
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
                    <th>Topic</th>
                    <th>Account</th>
                    <th>Trainer(s)</th>
                    <th>BU Head</th>
                    <th>Trainees</th>
                    <th>Dates</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((t) => (
                    <tr key={t.id}>
                      <td>{t.topic}</td>
                      <td>{t.account || "-"}</td>
                      <td>{t.trainer_names?.join(", ") || t.trainer_name}</td>
                      <td>{t.bu_head_name}</td>
                      <td>{t.trainee_count}</td>
                      <td>
                        {t.start_date} &rarr; {t.end_date}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGES[t.status] || "bg-secondary"}`}>{t.status}</span>
                      </td>
                      <td className="text-end">
                        {isBuHead && t.status === "PENDING_APPROVAL" && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-success me-2"
                              disabled={approveMutation.isPending}
                              onClick={() => approveMutation.mutate(t.id)}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger me-2"
                              onClick={() => {
                                setReason("");
                                setRejecting(t);
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <Link className="btn btn-sm btn-outline-primary" to={`/hrms/training/${t.id}`}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {data?.content?.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center text-muted py-3">
                        No training programs found.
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

      <Modal
        show={!!rejecting}
        title={`Reject "${rejecting?.topic}"`}
        onClose={() => setRejecting(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setRejecting(null)}>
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
