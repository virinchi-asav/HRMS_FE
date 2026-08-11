import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { applyForJob } from "../../api/candidates";
import { getPublicJob } from "../../api/jobs";
import PageSpinner from "../../components/PageSpinner";

const EMPTY_FORM = {
  candidate_name: "",
  candidate_number: "",
  candidate_email: "",
  candidate_job_title: "",
  candidate_address: "",
  candidate_pin_code: "",
  candidate_city: "",
  candidate_state: "",
  candidate_experience_yrs: "",
  candidate_experience_month: "",
  candidate_employer: "",
  candidate_location: "",
  candidate_ctc: "",
  candidate_expected_ctc: "",
  candidate_doj_date: "",
};

export default function CareerDetail() {
  const { id } = useParams();
  const { data: job, isLoading } = useQuery({
    queryKey: ["public-job", id],
    queryFn: () => getPublicJob(id),
  });

  const [form, setForm] = useState(EMPTY_FORM);
  const [resume, setResume] = useState(null);
  const [error, setError] = useState(null);

  const applyMutation = useMutation({
    mutationFn: () => {
      const { candidate_doj_date, ...rest } = form;
      const candidate_doj = candidate_doj_date ? candidate_doj_date.replaceAll("-", "") : "";
      return applyForJob({ ...rest, job_id: id, candidate_doj }, resume);
    },
    onError: () => setError("Something went wrong submitting your application. Please check your resume file type (docx, pdf, jpg, png) and try again."),
  });

  if (isLoading) return <PageSpinner />;
  if (!job) return <div className="container py-5">Job not found.</div>;

  if (applyMutation.isSuccess) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: 600 }}>
        <i className="bi bi-check-circle-fill text-success display-4 mb-3" />
        <h3>Application submitted!</h3>
        <p className="text-muted">Thank you for applying to {job.job_title}. Our team will be in touch.</p>
      </div>
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!resume) {
      setError("Please attach your resume (docx, pdf, jpg, or png).");
      return;
    }
    applyMutation.mutate();
  }

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-lg-5">
          <h2>{job.job_title}</h2>
          <p className="text-muted">
            {job.department} &middot; {job.location} &middot; {job.employment_type}
          </p>
          <p className="text-muted small">
            Experience: {job.experience_from ?? "-"} to {job.experience_to ?? "-"} years
          </p>
          <h6 className="mt-4">Education Qualification</h6>
          <p className="text-muted small">{job.edu_qualification}</p>
          <h6 className="mt-3">Key Skills</h6>
          <p className="text-muted small">{job.key_skills}</p>
          <h6 className="mt-3">Job Description</h6>
          <p className="text-muted small" style={{ whiteSpace: "pre-wrap" }}>
            {job.job_description}
          </p>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Apply for this position</h5>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name *</label>
                    <input
                      className="form-control"
                      name="candidate_name"
                      required
                      minLength={5}
                      value={form.candidate_name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone Number *</label>
                    <input
                      className="form-control"
                      type="tel"
                      name="candidate_number"
                      required
                      value={form.candidate_number}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email *</label>
                    <input
                      className="form-control"
                      type="email"
                      name="candidate_email"
                      required
                      value={form.candidate_email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Current Job Title *</label>
                    <input
                      className="form-control"
                      name="candidate_job_title"
                      required
                      value={form.candidate_job_title}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Experience (yrs)</label>
                    <input
                      className="form-control"
                      type="number"
                      name="candidate_experience_yrs"
                      value={form.candidate_experience_yrs}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Experience (mo)</label>
                    <input
                      className="form-control"
                      type="number"
                      name="candidate_experience_month"
                      value={form.candidate_experience_month}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Current Employer</label>
                    <input
                      className="form-control"
                      name="candidate_employer"
                      value={form.candidate_employer}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Current Location</label>
                    <input
                      className="form-control"
                      name="candidate_location"
                      value={form.candidate_location}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Current CTC</label>
                    <input className="form-control" name="candidate_ctc" value={form.candidate_ctc} onChange={handleChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Expected CTC</label>
                    <input
                      className="form-control"
                      name="candidate_expected_ctc"
                      value={form.candidate_expected_ctc}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Available From *</label>
                    <input
                      className="form-control"
                      type="date"
                      name="candidate_doj_date"
                      required
                      value={form.candidate_doj_date}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Resume (docx, pdf, jpg, png - max 2MB) *</label>
                    <input
                      className="form-control"
                      type="file"
                      accept=".docx,.pdf,.jpg,.jpeg,.png"
                      required
                      onChange={(e) => setResume(e.target.files[0])}
                    />
                  </div>
                </div>
                <button className="btn btn-primary w-100 mt-4" type="submit" disabled={applyMutation.isPending}>
                  {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
