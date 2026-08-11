import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { listCandidates } from "../../api/candidates";
import PageSpinner from "../../components/PageSpinner";

export default function CandidatesList() {
  const { data: candidates, isLoading } = useQuery({ queryKey: ["candidates"], queryFn: listCandidates });

  return (
    <div>
      <h4 className="mb-3">Candidates</h4>
      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Applied For</th>
                  <th>Applied On</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {candidates?.map((c) => (
                  <tr key={c.id}>
                    <td>{c.candidate_name}</td>
                    <td>{c.candidate_email}</td>
                    <td>{c.candidate_number}</td>
                    <td>{c.candidate_job_title || "-"}</td>
                    <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "-"}</td>
                    <td className="text-end">
                      <Link className="btn btn-sm btn-outline-primary" to={`/hrms/candidates/${c.id}`}>
                        View
                      </Link>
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
