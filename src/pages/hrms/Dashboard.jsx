import { useAuth } from "../../context/AuthContext";

const ROLE_LABELS = {
  1: "Admin",
  2: "HR",
  4: "Candidate",
  5: "Manager",
  6: "Team Member",
  7: "BU Head",
};

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h3 className="mb-1">Welcome, {user.name}</h3>
      <p className="text-muted">
        You're signed in as <strong>{ROLE_LABELS[user.role] || "User"}</strong>.
      </p>
      <div className="card shadow-sm mt-4">
        <div className="card-body">
          <p className="mb-0 text-muted">
            Use the sidebar to manage your profile, track your skills, and (depending on
            your role) manage users, clients, jobs, and candidates.
          </p>
        </div>
      </div>
    </div>
  );
}
