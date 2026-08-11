import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as certificatesApi from "../../api/certificates";
import PageSpinner from "../../components/PageSpinner";

export default function CertificateTemplateManagement() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const { data: template, isLoading } = useQuery({
    queryKey: ["certificate-template"],
    queryFn: certificatesApi.getCertificateTemplate,
  });

  const uploadMutation = useMutation({
    mutationFn: () => certificatesApi.uploadCertificateTemplate(file),
    onSuccess: () => {
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ["certificate-template"] });
    },
    onError: (err) => setError(err.response?.data?.detail || "Could not upload this template."),
  });

  return (
    <div style={{ maxWidth: 640 }}>
      <h4 className="mb-3">Certificate Template</h4>
      <p className="text-muted small">
        A single global template image is used whenever a certificate is issued to a Trainee - the recipient's
        name, the training topic, and the issue date are overlaid on top of it. Uploading a new template replaces
        the one used for future certificates; certificates already issued are unaffected.
      </p>

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <>
              {template ? (
                <div className="mb-3">
                  <div className="text-muted small mb-1">Current template</div>
                  <img src={template.file_url} alt="Certificate template" className="img-fluid border rounded" />
                  <div className="text-muted small mt-1">
                    Uploaded by {template.uploaded_by_name}
                    {template.created_at ? ` on ${new Date(template.created_at).toLocaleDateString()}` : ""}
                  </div>
                </div>
              ) : (
                <p className="text-muted">No template has been uploaded yet.</p>
              )}

              {error && <div className="alert alert-danger py-2">{error}</div>}
              <div className="input-group">
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
                <button
                  className="btn btn-primary"
                  disabled={uploadMutation.isPending || !file}
                  onClick={() => {
                    setError(null);
                    uploadMutation.mutate();
                  }}
                >
                  {uploadMutation.isPending ? "Uploading..." : "Upload"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
