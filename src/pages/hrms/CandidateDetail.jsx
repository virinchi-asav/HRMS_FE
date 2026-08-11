import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getCandidate } from "../../api/candidates";
import PageSpinner from "../../components/PageSpinner";

function Row({ label, value, full }) {
  return (
    <div className={full ? "col-12" : "col-md-6"}>
      <div className="text-muted small">{label}</div>
      <div>{value ?? "-"}</div>
    </div>
  );
}

export default function CandidateDetail() {
  const { id } = useParams();
  const { data: candidate, isLoading } = useQuery({ queryKey: ["candidate", id], queryFn: () => getCandidate(id) });

  if (isLoading) return <PageSpinner />;
  if (!candidate) return <div>Candidate not found.</div>;

  return (
    <div>
      <h4 className="mb-3">{candidate.candidate_name}</h4>
      <div className="card shadow-sm">
        <div className="card-body row g-3">
          <Row label="Email" value={candidate.candidate_email} />
          <Row label="Phone" value={candidate.candidate_number} />
          <Row label="Applied For" value={candidate.candidate_job_title} />
          <Row label="Current Employer" value={candidate.candidate_employer} />
          <Row label="Current Location" value={candidate.candidate_location} />
          <Row label="Address" value={candidate.candidate_address} />
          <Row label="City / State" value={[candidate.candidate_city, candidate.candidate_state].filter(Boolean).join(", ")} />
          <Row label="Pin Code" value={candidate.candidate_pin_code} />
          <Row label="Experience" value={`${candidate.candidate_experience_yrs || 0}y ${candidate.candidate_experience_month || 0}m`} />
          <Row label="Current CTC" value={candidate.candidate_ctc} />
          <Row label="Expected CTC" value={candidate.candidate_expected_ctc} full />
          <div className="col-12">
            <a className="btn btn-outline-primary btn-sm" href={candidate.candidate_resume} target="_blank" rel="noreferrer">
              <i className="bi bi-file-earmark-arrow-down me-1" />
              View Resume
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
