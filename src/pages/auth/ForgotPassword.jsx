import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../api/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <p>If that email exists, a reset link has been sent.</p>
        <Link to="/login" className="btn btn-outline-primary">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <p className="text-muted small">Enter your email and we'll send you a reset link.</p>
      <div className="mb-3">
        <label className="form-label">Email</label>
        <input
          type="email"
          className="form-control"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button className="btn btn-primary w-100" type="submit" disabled={busy}>
        {busy ? "Sending..." : "Send reset link"}
      </button>
      <div className="text-center mt-3">
        <Link to="/login" className="small">
          Back to login
        </Link>
      </div>
    </form>
  );
}
