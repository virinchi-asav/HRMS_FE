import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as accountsApi from "../../api/kmsAccounts";
import * as taskAssessmentsApi from "../../api/taskAssessments";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";
import { ROLES, useAuth } from "../../context/AuthContext";

const OTHER_VALUE = "__other__";

function emptyBankForm() {
  return { name: "", description: "", account_id: "", other_account_type: "" };
}

export default function QuestionBankList() {
  const { user } = useAuth();
  const isAdminOrHr = user.role === ROLES.ADMIN || user.role === ROLES.HR;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [accountFilter, setAccountFilter] = useState("");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyBankForm());
  const [error, setError] = useState(null);

  const { data: accounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });

  const { data, isLoading } = useQuery({
    queryKey: ["task-assessment-banks", page, search, accountFilter],
    queryFn: () =>
      taskAssessmentsApi.listBanks({
        page,
        size: 10,
        search: search || undefined,
        account_id: accountFilter || undefined,
      }),
  });

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  const createMutation = useMutation({
    mutationFn: () =>
      taskAssessmentsApi.createBank({
        name: form.name,
        description: form.description || null,
        account_id: form.account_id && form.account_id !== OTHER_VALUE ? Number(form.account_id) : null,
        custom_account_type: form.account_id === OTHER_VALUE ? form.other_account_type : null,
      }),
    onSuccess: () => {
      setCreating(false);
      setForm(emptyBankForm());
      queryClient.invalidateQueries({ queryKey: ["task-assessment-banks"] });
    },
    onError: (err) => setError(err.response?.data?.message || "Could not create this question bank."),
  });

  const isOther = form.account_id === OTHER_VALUE;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Question Banks</h4>
        {isAdminOrHr && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setError(null);
              setForm(emptyBankForm());
              setCreating(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" />
            New Question Bank
          </button>
        )}
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-auto" style={{ minWidth: 260 }}>
              <input
                className="form-control form-control-sm"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => {
                  setPage(0);
                  setSearch(e.target.value);
                }}
              />
            </div>
            <div className="col-auto" style={{ minWidth: 200 }}>
              <select
                className="form-select form-select-sm"
                value={accountFilter}
                onChange={(e) => {
                  setPage(0);
                  setAccountFilter(e.target.value);
                }}
              >
                <option value="">All Account Types</option>
                {accounts?.map((a) => (
                  <option key={a.accountId} value={a.accountId}>
                    {a.accountName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <PageSpinner />
          ) : (
            <>
              <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Account Type</th>
                    <th>Questions</th>
                    <th>Created By</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((b) => (
                    <tr key={b.id}>
                      <td>{b.name}</td>
                      <td className="text-muted">{b.description || "-"}</td>
                      <td>{b.account_name || b.custom_account_type || "-"}</td>
                      <td>{b.question_count}</td>
                      <td>{b.created_by_name}</td>
                      <td className="text-end">
                        <Link className="btn btn-sm btn-outline-primary" to={`/hrms/task-assessments/banks/${b.id}`}>
                          {isAdminOrHr ? "Manage" : "View"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {data?.content?.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-3">
                        No question banks found.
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
        show={creating}
        title="New Question Bank"
        onClose={() => setCreating(false)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              disabled={createMutation.isPending || !form.name.trim() || (isOther && !form.other_account_type.trim())}
              onClick={() => {
                setError(null);
                createMutation.mutate();
              }}
            >
              {createMutation.isPending ? "Creating..." : "Create"}
            </button>
          </>
        }
      >
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input className="form-control" value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Description (optional)</label>
          <textarea
            className="form-control"
            rows={2}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>
        <div className="mb-0">
          <label className="form-label">Account Type</label>
          <select className="form-select" value={form.account_id} onChange={(e) => set("account_id", e.target.value)}>
            <option value="">Unspecified</option>
            {accounts?.map((a) => (
              <option key={a.accountId} value={a.accountId}>
                {a.accountName}
              </option>
            ))}
            <option value={OTHER_VALUE}>Other...</option>
          </select>
          {isOther && (
            <input
              className="form-control mt-2"
              placeholder="Type the new account type"
              value={form.other_account_type}
              onChange={(e) => set("other_account_type", e.target.value)}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
