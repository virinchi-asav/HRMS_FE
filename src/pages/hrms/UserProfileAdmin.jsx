import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { getUserProfileForAdmin, updateUserProfileAsAdmin } from "../../api/users";
import PageSpinner from "../../components/PageSpinner";
import ProfileForm from "../../components/ProfileForm";

export default function UserProfileAdmin() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["user-profile-admin", id],
    queryFn: () => getUserProfileForAdmin(id),
  });

  const saveMutation = useMutation({
    mutationFn: ({ data: formData, files }) => updateUserProfileAsAdmin(id, formData, files),
    onSuccess: () => {
      setMessage({ type: "success", text: "Profile updated successfully." });
      queryClient.invalidateQueries({ queryKey: ["user-profile-admin", id] });
    },
    onError: () => setMessage({ type: "danger", text: "Could not save this profile." }),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div>
      <h4 className="mb-3">Edit Profile: {data.user.name}</h4>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      <ProfileForm
        initialData={data.user}
        mode="admin"
        submitting={saveMutation.isPending}
        onSubmit={(formData, files) => saveMutation.mutate({ data: formData, files })}
        reportingCandidates={data.reporting_candidates}
      />
    </div>
  );
}
