import { Link, Outlet } from "react-router-dom";

export default function SurveyLayout() {
  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <header className="navbar navbar-light bg-white border-bottom">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            MKS Vision
          </Link>
          <span className="navbar-text">Customer Satisfaction Survey</span>
        </div>
      </header>
      <main className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container" style={{ maxWidth: 640 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
