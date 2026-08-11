import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
      <div className="card shadow-sm" style={{ width: "100%", maxWidth: 420 }}>
        <div className="card-body p-4">
          <h4 className="text-center fw-bold mb-4">MKS HRMS</h4>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
