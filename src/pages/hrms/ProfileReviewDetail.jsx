import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProfileForReview, submitProfileReview } from "../../api/admin";
import PageSpinner from "../../components/PageSpinner";

function Row({ label, value }) {
  return (
    <div className="col-md-6">
      <div className="text-muted small">{label}</div>
      <div>{value ?? "-"}</div>
    </div>
  );
}

export default function ProfileReviewDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [adminMessage, setAdminMessage] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile-review", id],
    queryFn: () => getProfileForReview(id),
  });

  const reviewMutation = useMutation({
    mutationFn: (status) => submitProfileReview(id, adminMessage, status),
    onSuccess: () => navigate("/hrms/profile-reviews"),
  });

  if (isLoading) return <PageSpinner />;
  if (!profile) return <div>Profile not found.</div>;

  return (
    <div>
      <h4 className="mb-3">Review Profile: {profile.name}</h4>
      <div className="card shadow-sm mb-3">
        <div className="card-body row g-3">
          <Row label="Email" value={profile.email} />
          <Row label="Employee ID" value={profile.employee_id} />
          <Row label="Department" value={profile.department} />
          <Row label="Job Title" value={profile.job_title} />
          <Row label="Mobile" value={profile.mobile_phone} />
          <Row label="Date of Joining" value={profile.date_of_joining} />
          <Row label="Present Address" value={profile.present_address} />
          <Row label="Education (10th)" value={`${profile.tenth_school_name || ""} ${profile.tenth_board || ""}`} />
          <Row label="Education (12th)" value={`${profile.twelfth_school_name || ""} ${profile.twelfth_board || ""}`} />
          <Row label="Graduation" value={`${profile.graduation_school_name || ""} ${profile.graduation_degree || ""}`} />
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <label className="form-label">Admin Message</label>
          <textarea
            className="form-control mb-3"
            rows={3}
            value={adminMessage}
            onChange={(e) => setAdminMessage(e.target.value)}
            placeholder="Feedback for the employee (shown if you request updates)"
          />
          <div className="d-flex gap-2">
            <button
              className="btn btn-success"
              onClick={() => reviewMutation.mutate("reviewed_accepted")}
              disabled={reviewMutation.isPending}
            >
              Accept Profile
            </button>
            <button
              className="btn btn-outline-warning"
              onClick={() => reviewMutation.mutate("needs_update")}
              disabled={reviewMutation.isPending}
            >
              Request Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
