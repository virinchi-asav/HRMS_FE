import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import * as accountsApi from "../../api/kmsAccounts";
import * as departmentsApi from "../../api/kmsDepartments";
import * as reportsApi from "../../api/reports";
import SimpleBarChart from "../../components/charts/SimpleBarChart";
import PageSpinner from "../../components/PageSpinner";
import { parseUtc } from "../../utils/dates";

const MONTH_OPTIONS = [3, 6, 12];

const TRAINING_STATUSES = ["PENDING_APPROVAL", "APPROVED", "REJECTED", "COMPLETED"];

const KMS_RANGE_OPTIONS = [
  { key: "15", label: "Last 15 days", days: 15 },
  { key: "30", label: "Last 30 days", days: 30 },
  { key: "custom", label: "Custom range", days: null },
];

function StatTile({ label, value }) {
  return (
    <div className="col-6 col-md-3">
      <div className="border rounded p-3 text-center h-100">
        <div className="fs-3 fw-semibold">{value}</div>
        <div className="text-muted small">{label}</div>
      </div>
    </div>
  );
}

function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: "short", year: "2-digit" });
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days) {
  const d = new Date();
  d.setDate(d.getDate() - (days - 1));
  return d.toISOString().slice(0, 10);
}

export default function ReportsList() {
  const [months, setMonths] = useState(6);
  const [accountIds, setAccountIds] = useState([]);
  const [departmentIds, setDepartmentIds] = useState([]);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("count_desc");
  const [tableSort, setTableSort] = useState({ key: "training_count", dir: "desc" });

  const [kmsRange, setKmsRange] = useState("30");
  const [kmsCustomStart, setKmsCustomStart] = useState(daysAgoIso(30));
  const [kmsCustomEnd, setKmsCustomEnd] = useState(todayIso());
  const [kmsAccountId, setKmsAccountId] = useState("");
  const [kmsTableSort, setKmsTableSort] = useState({ key: "view_count", dir: "desc" });

  const { data: accounts } = useQuery({ queryKey: ["kms-accounts"], queryFn: accountsApi.listAccounts });
  const { data: departments } = useQuery({ queryKey: ["kms-departments"], queryFn: departmentsApi.listDepartments });

  const { data: report, isLoading } = useQuery({
    queryKey: ["reports", "trainings", months, accountIds, departmentIds, status, sort],
    queryFn: () =>
      reportsApi.getTrainingReport({
        months,
        account_ids: accountIds.length ? accountIds : undefined,
        department_ids: departmentIds.length ? departmentIds : undefined,
        status: status || undefined,
        sort,
      }),
  });

  const kmsRangeOption = KMS_RANGE_OPTIONS.find((o) => o.key === kmsRange);
  const { data: kmsReport, isLoading: kmsLoading } = useQuery({
    queryKey: ["reports", "kms-usage", kmsRange, kmsCustomStart, kmsCustomEnd, kmsAccountId],
    queryFn: () =>
      reportsApi.getKmsUsageReport(
        kmsRangeOption.days
          ? { days: kmsRangeOption.days, account_id: kmsAccountId || undefined }
          : { start_date: kmsCustomStart, end_date: kmsCustomEnd, account_id: kmsAccountId || undefined }
      ),
    enabled: kmsRangeOption.days != null || (!!kmsCustomStart && !!kmsCustomEnd),
  });

  function toggleKmsTableSort(key) {
    setKmsTableSort((s) => (s.key === key ? { key, dir: s.dir === "desc" ? "asc" : "desc" } : { key, dir: "desc" }));
  }

  const kmsSortedUsers = (() => {
    if (!kmsReport) return [];
    const rows = [...kmsReport.users];
    rows.sort((a, b) => {
      const dir = kmsTableSort.dir === "asc" ? 1 : -1;
      const av = a[kmsTableSort.key];
      const bv = b[kmsTableSort.key];
      if (typeof av === "string") return av.localeCompare(bv) * dir;
      return (av - bv) * dir;
    });
    return rows;
  })();

  function toggleInList(list, setList, value) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  function toggleTableSort(key) {
    setTableSort((s) => (s.key === key ? { key, dir: s.dir === "desc" ? "asc" : "desc" } : { key, dir: "desc" }));
  }

  const mergedRows = (() => {
    if (!report) return [];
    const byKey = new Map();
    for (const row of report.training_programs.by_account) {
      const key = `${row.account_id ?? "none"}`;
      byKey.set(key, {
        account_name: row.account_name,
        department_name: row.department_name,
        training_count: row.count,
        task_count: 0,
      });
    }
    for (const row of report.task_assessments.by_account) {
      const key = `${row.account_id ?? "none"}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.task_count = row.count;
      } else {
        byKey.set(key, {
          account_name: row.account_name,
          department_name: row.department_name,
          training_count: 0,
          task_count: row.count,
        });
      }
    }
    const rows = Array.from(byKey.values());
    rows.sort((a, b) => {
      const dir = tableSort.dir === "asc" ? 1 : -1;
      const av = a[tableSort.key];
      const bv = b[tableSort.key];
      if (typeof av === "string") return av.localeCompare(bv) * dir;
      return (av - bv) * dir;
    });
    return rows;
  })();

  return (
    <div>
      <h4 className="mb-3">Reports</h4>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-auto">
              <label className="form-label small mb-1">Time Window</label>
              <div className="btn-group btn-group-sm" role="group">
                {MONTH_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`btn ${months === m ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setMonths(m)}
                  >
                    Last {m} mo
                  </button>
                ))}
              </div>
            </div>
            <div className="col-auto" style={{ minWidth: 200 }}>
              <label className="form-label small mb-1">Status</label>
              <select className="form-select form-select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All statuses</option>
                {TRAINING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-auto" style={{ minWidth: 200 }}>
              <label className="form-label small mb-1">Sort Categories By</label>
              <select className="form-select form-select-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="count_desc">Count (high to low)</option>
                <option value="count_asc">Count (low to high)</option>
                <option value="name_asc">Name (A-Z)</option>
              </select>
            </div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-md-6">
              <label className="form-label small mb-1">Account Type</label>
              <div className="border rounded p-2" style={{ maxHeight: 140, overflowY: "auto" }}>
                {accounts?.map((a) => (
                  <div className="form-check form-check-inline" key={a.accountId}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`report-account-${a.accountId}`}
                      checked={accountIds.includes(a.accountId)}
                      onChange={() => toggleInList(accountIds, setAccountIds, a.accountId)}
                    />
                    <label className="form-check-label small" htmlFor={`report-account-${a.accountId}`}>
                      {a.accountName}
                    </label>
                  </div>
                ))}
                {!accounts?.length && <p className="text-muted small mb-0">No account types found.</p>}
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label small mb-1">Department</label>
              <div className="border rounded p-2" style={{ maxHeight: 140, overflowY: "auto" }}>
                {departments?.map((d) => (
                  <div className="form-check form-check-inline" key={d.departmentId}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`report-dept-${d.departmentId}`}
                      checked={departmentIds.includes(d.departmentId)}
                      onChange={() => toggleInList(departmentIds, setDepartmentIds, d.departmentId)}
                    />
                    <label className="form-check-label small" htmlFor={`report-dept-${d.departmentId}`}>
                      {d.departmentName}
                    </label>
                  </div>
                ))}
                {!departments?.length && <p className="text-muted small mb-0">No departments found.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isLoading || !report ? (
        <PageSpinner />
      ) : (
        <>
          <div className="text-muted small mb-2">
            Showing {report.range_start} &rarr; {report.range_end}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="card shadow-sm h-100">
                <div className="card-header">Training Programs</div>
                <div className="card-body">
                  <div className="row g-2 mb-3">
                    <StatTile label="Total (window)" value={report.training_programs.total} />
                  </div>
                  <h6 className="small text-muted">By Month</h6>
                  <SimpleBarChart
                    data={report.training_programs.by_month.map((m) => ({ label: monthLabel(m.month), value: m.count }))}
                    orientation="vertical"
                  />
                  <h6 className="small text-muted mt-3">By Account Type</h6>
                  <SimpleBarChart
                    data={report.training_programs.by_account.map((a) => ({ label: a.account_name, value: a.count }))}
                    orientation="horizontal"
                  />
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card shadow-sm h-100">
                <div className="card-header">Task Assessments</div>
                <div className="card-body">
                  <div className="row g-2 mb-3">
                    <StatTile label="Total (window)" value={report.task_assessments.total} />
                  </div>
                  <h6 className="small text-muted">By Month</h6>
                  <SimpleBarChart
                    data={report.task_assessments.by_month.map((m) => ({ label: monthLabel(m.month), value: m.count }))}
                    orientation="vertical"
                  />
                  <h6 className="small text-muted mt-3">By Account Type</h6>
                  <SimpleBarChart
                    data={report.task_assessments.by_account.map((a) => ({ label: a.account_name, value: a.count }))}
                    orientation="horizontal"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header">By Account Type / Department</div>
            <div className="card-body p-0">
              <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th role="button" onClick={() => toggleTableSort("account_name")}>
                      Account Type <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleTableSort("department_name")}>
                      Department <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleTableSort("training_count")}>
                      Trainings <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleTableSort("task_count")}>
                      Task Assessments <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mergedRows.map((row) => (
                    <tr key={`${row.account_name}-${row.department_name}`}>
                      <td>{row.account_name}</td>
                      <td>{row.department_name || "-"}</td>
                      <td>{row.training_count}</td>
                      <td>{row.task_count}</td>
                    </tr>
                  ))}
                  {mergedRows.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-3">
                        No data for the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </>
      )}

      <hr className="my-4" />

      <h5 className="mb-3">KMS Usage</h5>
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-auto">
              <label className="form-label small mb-1">Date Range</label>
              <div className="btn-group btn-group-sm" role="group">
                {KMS_RANGE_OPTIONS.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    className={`btn ${kmsRange === o.key ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setKmsRange(o.key)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            {kmsRange === "custom" && (
              <>
                <div className="col-auto">
                  <label className="form-label small mb-1">From</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={kmsCustomStart}
                    max={kmsCustomEnd}
                    onChange={(e) => setKmsCustomStart(e.target.value)}
                  />
                </div>
                <div className="col-auto">
                  <label className="form-label small mb-1">To</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={kmsCustomEnd}
                    min={kmsCustomStart}
                    max={todayIso()}
                    onChange={(e) => setKmsCustomEnd(e.target.value)}
                  />
                </div>
              </>
            )}
            <div className="col-auto" style={{ minWidth: 220 }}>
              <label className="form-label small mb-1">Account Type</label>
              <select
                className="form-select form-select-sm"
                value={kmsAccountId}
                onChange={(e) => setKmsAccountId(e.target.value)}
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
        </div>
      </div>

      {kmsLoading || !kmsReport ? (
        <PageSpinner />
      ) : (
        <>
          <div className="text-muted small mb-2">
            Showing {kmsReport.range_start} &rarr; {kmsReport.range_end}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="row g-2">
                    <StatTile label="Active Users" value={kmsReport.total_active_users} />
                    <StatTile label="Files Opened" value={kmsReport.total_views} />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card shadow-sm h-100">
                <div className="card-header">Active Users by Account Type</div>
                <div className="card-body">
                  <SimpleBarChart
                    data={kmsReport.by_account.map((a) => ({ label: a.account_name, value: a.user_count }))}
                    orientation="horizontal"
                    emptyLabel="No KMS activity in this window."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header">Who's Using KMS</div>
            <div className="card-body p-0">
              <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th role="button" onClick={() => toggleKmsTableSort("user_name")}>
                      Name <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleKmsTableSort("email")}>
                      Email <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleKmsTableSort("account_name")}>
                      Account Type <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleKmsTableSort("view_count")}>
                      Files Opened <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                    <th role="button" onClick={() => toggleKmsTableSort("last_viewed_at")}>
                      Last Active <i className="bi bi-arrow-down-up small text-muted" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {kmsSortedUsers.map((u) => (
                    <tr key={u.user_id}>
                      <td>{u.user_name}</td>
                      <td>{u.email}</td>
                      <td>{u.account_name}</td>
                      <td>{u.view_count}</td>
                      <td>{parseUtc(u.last_viewed_at).toLocaleString()}</td>
                    </tr>
                  ))}
                  {kmsSortedUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-3">
                        No one opened a KMS file in this window.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
