import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { requestProfileUpdate } from "../../api/admin";
import { getMyProfile, updateMyProfile } from "../../api/users";
import PageSpinner from "../../components/PageSpinner";
import ProfileForm from "../../components/ProfileForm";

export default function MyProfile() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState(null);
  const [reason, setReason] = useState("");

  const { data: profile, isLoading } = useQuery({ queryKey: ["my-profile"], queryFn: getMyProfile });

  const saveMutation = useMutation({
    mutationFn: ({ data, files }) => updateMyProfile(data, files),
    onSuccess: () => {
      setMessage({ type: "success", text: "Profile submitted for review." });
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    },
    onError: () => setMessage({ type: "danger", text: "Could not save your profile." }),
  });

  const requestUpdateMutation = useMutation({
    mutationFn: () => requestProfileUpdate(reason),
    onSuccess: () => {
      setMessage({ type: "success", text: "Your update request has been submitted for approval." });
      setReason("");
    },
    onError: () => setMessage({ type: "danger", text: "Could not submit update request." }),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div>
      <h4 className="mb-3">My Profile</h4>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {profile.status && (
        <div className="alert alert-info">
          Profile status: <strong>{profile.status}</strong>
          {profile.admin_message && ` — ${profile.admin_message}`}
        </div>
      )}

      {!profile.can_update && (
        <div className="card mb-3">
          <div className="card-body">
            <p className="mb-2">
              Your profile is currently locked for editing. Submit a request to unlock it.
            </p>
            <div className="input-group" style={{ maxWidth: 500 }}>
              <input
                className="form-control"
                placeholder="Reason for update"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <button
                className="btn btn-outline-primary"
                onClick={() => requestUpdateMutation.mutate()}
                disabled={requestUpdateMutation.isPending}
              >
                Request Update Access
              </button>
            </div>
          </div>
        </div>
      )}

      <ProfileForm
        initialData={profile}
        mode="self"
        canEdit={profile.can_update}
        submitting={saveMutation.isPending}
        onSubmit={(data, files) => saveMutation.mutate({ data, files })}
      />
    </div>
  );
}
