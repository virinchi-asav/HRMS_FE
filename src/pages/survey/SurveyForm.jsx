import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClientByUsername, submitSurvey } from "../../api/survey";
import PageSpinner from "../../components/PageSpinner";
import StarRating from "../../components/StarRating";

const FIELDS = [
  ["delivery", "Delivery"],
  ["quality", "Quality"],
  ["expertise", "Expertise"],
  ["mksvalues", "MKS Values"],
  ["overallservicesatisfaction", "Overall Service Satisfaction"],
];

export default function SurveyForm() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [ratings, setRatings] = useState({
    delivery: 0,
    quality: 0,
    expertise: 0,
    mksvalues: 0,
    overallservicesatisfaction: 0,
  });
  const [comments, setComments] = useState("");
  const [error, setError] = useState(null);

  const { data: client, isLoading } = useQuery({
    queryKey: ["survey-client", username],
    queryFn: () => getClientByUsername(username),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitSurvey({ client_id: client.id, comments, ...ratings }),
    onSuccess: () => navigate("/survey/thanks"),
    onError: () => setError("Something went wrong submitting your feedback."),
  });

  if (isLoading) return <PageSpinner />;
  if (!client) return <div className="alert alert-danger">Survey link not found.</div>;

  function handleSubmit(e) {
    e.preventDefault();
    if (Object.values(ratings).some((v) => v === 0)) {
      setError("Please rate all categories before submitting.");
      return;
    }
    setError(null);
    submitMutation.mutate();
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <h4>Hi {client.firstname}, we'd love your feedback</h4>
        <p className="text-muted">Let us know how MKS Vision has been doing for {client.organization}.</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          {FIELDS.map(([key, label]) => (
            <StarRating
              key={key}
              label={label}
              value={ratings[key]}
              onChange={(v) => setRatings({ ...ratings, [key]: v })}
            />
          ))}
          <div className="mb-3">
            <label className="form-label">Comments</label>
            <textarea className="form-control" rows={3} value={comments} onChange={(e) => setComments(e.target.value)} />
          </div>
          <button className="btn btn-primary w-100" type="submit" disabled={submitMutation.isPending}>
            {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
          </button>
        </form>
      </div>
    </div>
  );
}
