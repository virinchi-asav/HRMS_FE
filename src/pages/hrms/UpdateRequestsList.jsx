import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as adminApi from "../../api/admin";
import PageSpinner from "../../components/PageSpinner";

export default function UpdateRequestsList() {
  const queryClient = useQueryClient();
  const [showAll, setShowAll] = useState(false);

  const { data: requests, isLoading } = useQuery({
    queryKey: ["update-requests", showAll],
    queryFn: () => (showAll ? adminApi.listAllUpdateRequests() : adminApi.listPendingUpdateRequests()),
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action, adminNote }) => adminApi.handleUpdateRequest(id, action, adminNote),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["update-requests"] }),
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Update Requests</h4>
        <div className="form-check form-switch">
          <input
            className="form-check-input"
            type="checkbox"
            id="showAll"
            checked={showAll}
            onChange={(e) => setShowAll(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="showAll">
            Show all (including resolved)
          </label>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : requests?.length === 0 ? (
            <p className="text-muted mb-0">No requests to show.</p>
          ) : (
            <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Admin Note</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {requests?.map((r) => (
                  <tr key={r.id}>
                    <td>{r.user?.name || r.user_id}</td>
                    <td className="small">{r.reason || "-"}</td>
                    <td>
                      <span
                        className={`badge bg-${
                          r.status === "approved" ? "success" : r.status === "rejected" ? "danger" : "warning text-dark"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="small">{r.admin_note || "-"}</td>
                    <td className="text-end">
                      {r.status === "pending" && (
                        <>
                          <button
                            className="btn btn-sm btn-success me-2"
                            onClick={() => actionMutation.mutate({ id: r.id, action: "approve" })}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              const note = window.prompt("Reason for rejection (optional):") || "";
                              actionMutation.mutate({ id: r.id, action: "reject", adminNote: note });
                            }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
