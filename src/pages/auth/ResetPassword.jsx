import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../../api/auth";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetPassword(email, token, password);
      navigate("/login", { replace: true });
    } catch {
      setError("This reset link is invalid or has expired.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <div className="mb-3">
        <label className="form-label">New password</label>
        <input
          type="password"
          className="form-control"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button className="btn btn-primary w-100" type="submit" disabled={busy}>
        {busy ? "Resetting..." : "Reset password"}
      </button>
      <div className="text-center mt-3">
        <Link to="/login" className="small">
          Back to login
        </Link>
      </div>
    </form>
  );
}
