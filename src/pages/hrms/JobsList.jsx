import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import * as jobsApi from "../../api/jobs";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";

const EMPTY = {
  job_title: "",
  experience_from: "",
  experience_to: "",
  employment_type: "",
  location: "",
  department: "",
  edu_qualification: "",
  key_skills: "",
  job_description: "",
};

export default function JobsList() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data: jobs, isLoading } = useQuery({ queryKey: ["admin-jobs"], queryFn: jobsApi.listJobs });

  const saveMutation = useMutation({
    mutationFn: () => (editing?.id ? jobsApi.updateJob(editing.id, form) : jobsApi.createJob(form)),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => jobsApi.deleteJob(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-jobs"] }),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => jobsApi.restoreJob(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-jobs"] }),
  });

  function openNew() {
    setForm(EMPTY);
    setEditing({});
  }

  function openEdit(job) {
    setForm({
      job_title: job.job_title,
      experience_from: job.experience_from ?? "",
      experience_to: job.experience_to ?? "",
      employment_type: job.employment_type,
      location: job.location,
      department: job.department,
      edu_qualification: job.edu_qualification,
      key_skills: job.key_skills,
      job_description: job.job_description,
    });
    setEditing(job);
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Jobs</h4>
        <button className="btn btn-primary btn-sm" onClick={openNew}>
          <i className="bi bi-plus-lg me-1" />
          Add Job
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Department</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {jobs?.map((job) => (
                  <tr key={job.id} className={job.deleted_at ? "text-muted" : ""}>
                    <td>
                      <Link to={`/hrms/jobs/${job.id}`}>{job.job_title}</Link>
                    </td>
                    <td>{job.department}</td>
                    <td>{job.location}</td>
                    <td>{job.employment_type}</td>
                    <td>
                      {job.deleted_at ? <span className="badge bg-secondary">Deleted</span> : <span className="badge bg-success">Active</span>}
                    </td>
                    <td className="text-end">
                      {job.deleted_at ? (
                        <button className="btn btn-sm btn-outline-success" onClick={() => restoreMutation.mutate(job.id)}>
                          Restore
                        </button>
                      ) : (
                        <>
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(job)}>
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => window.confirm("Delete this job?") && deleteMutation.mutate(job.id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        show={!!editing}
        title={editing?.id ? "Edit Job" : "Add Job"}
        size="lg"
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Job Title</label>
            <input className="form-control" value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Experience From</label>
            <input type="number" className="form-control" value={form.experience_from} onChange={(e) => setForm({ ...form, experience_from: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Experience To</label>
            <input type="number" className="form-control" value={form.experience_to} onChange={(e) => setForm({ ...form, experience_to: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Employment Type</label>
            <input className="form-control" value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Location</label>
            <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Department</label>
            <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Education Qualification</label>
            <input className="form-control" value={form.edu_qualification} onChange={(e) => setForm({ ...form, edu_qualification: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Key Skills</label>
            <input className="form-control" value={form.key_skills} onChange={(e) => setForm({ ...form, key_skills: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Job Description</label>
            <textarea className="form-control" rows={4} value={form.job_description} onChange={(e) => setForm({ ...form, job_description: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
