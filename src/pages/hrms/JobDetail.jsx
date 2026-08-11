import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { listCandidates } from "../../api/candidates";
import { getJob } from "../../api/jobs";
import PageSpinner from "../../components/PageSpinner";

export default function JobDetail() {
  const { id } = useParams();

  const { data: job, isLoading: jobLoading } = useQuery({ queryKey: ["job", id], queryFn: () => getJob(id) });
  const { data: candidates, isLoading: candidatesLoading } = useQuery({
    queryKey: ["candidates"],
    queryFn: listCandidates,
  });

  if (jobLoading) return <PageSpinner />;
  if (!job) return <div>Job not found.</div>;

  const applicants = (candidates || []).filter((c) => c.job_id === job.id);

  return (
    <div>
      <h4>{job.job_title}</h4>
      <p className="text-muted">
        {job.department} &middot; {job.location} &middot; {job.employment_type}
      </p>

      <div className="card shadow-sm mt-4">
        <div className="card-body">
          <h6>Applicants ({applicants.length})</h6>
          {candidatesLoading ? (
            <PageSpinner />
          ) : applicants.length === 0 ? (
            <p className="text-muted small mb-0">No applications yet.</p>
          ) : (
            <div className="table-responsive">
            <table className="table table-sm table-hover">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Experience</th>
                  <th>Resume</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((c) => (
                  <tr key={c.id}>
                    <td>{c.candidate_name}</td>
                    <td>{c.candidate_email}</td>
                    <td>{c.candidate_number}</td>
                    <td>
                      {c.candidate_experience_yrs || 0}y {c.candidate_experience_month || 0}m
                    </td>
                    <td>
                      <a href={c.candidate_resume} target="_blank" rel="noreferrer">
                        View
                      </a>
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
