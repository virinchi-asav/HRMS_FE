import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { listPublicJobs } from "../../api/jobs";
import PageHero from "../../components/PageHero";
import PageSpinner from "../../components/PageSpinner";

export default function Careers() {
  const { data: jobs, isLoading, isError } = useQuery({
    queryKey: ["public-jobs"],
    queryFn: listPublicJobs,
  });

  return (
    <div>
      <PageHero title="Careers at MKS Vision" subtitle="Join a team that builds what's next." />
      <div className="container py-5">
        {isLoading && <PageSpinner />}
        {isError && <div className="alert alert-danger">Could not load job openings.</div>}
        {jobs && jobs.length === 0 && (
          <p className="text-muted text-center">No open positions right now. Check back soon!</p>
        )}
        <div className="row g-3">
          {jobs?.map((job) => (
            <div className="col-md-6" key={job.id}>
              <Link to={`/careers/${job.id}`} className="text-decoration-none">
                <div className="card h-100 shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title">{job.job_title}</h5>
                    <p className="text-muted small mb-2">
                      {job.department} &middot; {job.location} &middot; {job.employment_type}
                    </p>
                    <p className="card-text text-muted small text-truncate">{job.key_skills}</p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
