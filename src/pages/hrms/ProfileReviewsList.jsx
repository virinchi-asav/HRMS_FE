import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getPendingProfiles } from "../../api/admin";
import PageSpinner from "../../components/PageSpinner";

export default function ProfileReviewsList() {
  const { data: profiles, isLoading } = useQuery({ queryKey: ["pending-profiles"], queryFn: getPendingProfiles });

  return (
    <div>
      <h4 className="mb-3">Profile Reviews</h4>
      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : profiles?.length === 0 ? (
            <p className="text-muted mb-0">No profiles awaiting review.</p>
          ) : (
            <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {profiles?.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.email}</td>
                    <td>
                      <span className="badge bg-warning text-dark">{p.status}</span>
                    </td>
                    <td className="text-end">
                      <Link className="btn btn-sm btn-outline-primary" to={`/hrms/profile-reviews/${p.id}`}>
                        Review
                      </Link>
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
