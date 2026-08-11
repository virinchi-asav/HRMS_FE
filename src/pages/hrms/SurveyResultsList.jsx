import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import * as surveyApi from "../../api/survey";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

function average(survey) {
  const total = survey.delivery + survey.quality + survey.expertise + survey.mksvalues + survey.overallservicesatisfaction;
  return (total / 5).toFixed(1);
}

export default function SurveyResultsList() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["survey-results", page, search],
    queryFn: () => surveyApi.listSurveyResults({ page, size: 10, search: search || undefined }),
  });

  async function handleExport() {
    const blob = await surveyApi.exportSurveyResults();
    downloadBlob(blob, "Survey_Report.xlsx");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Survey Results</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={handleExport}>
          <i className="bi bi-download me-1" />
          Export
        </button>
      </div>

      <input
        className="form-control mb-3"
        style={{ maxWidth: 320 }}
        placeholder="Search by client name/email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
      />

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
                    <th>Delivery</th>
                    <th>Quality</th>
                    <th>Expertise</th>
                    <th>Values</th>
                    <th>Overall</th>
                    <th>Avg</th>
                    <th>Comments</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((s) => (
                    <tr key={s.id}>
                      <td>{s.delivery}</td>
                      <td>{s.quality}</td>
                      <td>{s.expertise}</td>
                      <td>{s.mksvalues}</td>
                      <td>{s.overallservicesatisfaction}</td>
                      <td className="fw-semibold">{average(s)}</td>
                      <td className="small">{s.comments || "NA"}</td>
                      <td>{s.created_at ? new Date(s.created_at).toLocaleDateString() : "-"}</td>
                    </tr>
                  ))}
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
