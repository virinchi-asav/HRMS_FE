import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { changePassword } from "../../api/auth";

export default function ChangePassword() {
  const [form, setForm] = useState({ current_password: "", password: "", password_confirm: "" });
  const [message, setMessage] = useState(null);

  const mutation = useMutation({
    mutationFn: () => changePassword(form.current_password, form.password, form.password_confirm),
    onSuccess: () => {
      setMessage({ type: "success", text: "Password changed successfully." });
      setForm({ current_password: "", password: "", password_confirm: "" });
    },
    onError: (err) => {
      setMessage({ type: "danger", text: err.response?.data?.detail || "Could not change password." });
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.password_confirm) {
      setMessage({ type: "danger", text: "New passwords do not match." });
      return;
    }
    setMessage(null);
    mutation.mutate();
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <h4>Change Password</h4>
      <div className="card shadow-sm mt-3">
        <div className="card-body">
          {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={form.current_password}
                onChange={(e) => setForm({ ...form, current_password: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                required
                minLength={5}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                required
                minLength={5}
                value={form.password_confirm}
                onChange={(e) => setForm({ ...form, password_confirm: e.target.value })}
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
