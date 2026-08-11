import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { submitContactForm } from "../api/contact";

export default function PublicLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            MKS Vision
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#publicNav"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="publicNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" to="/">
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/about-us">
                  About Us
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/information-technology">
                  IT Services
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/digital-services">
                  Digital Services
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/engineering-service">
                  Engineering Services
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/careers">
                  Careers
                </Link>
              </li>
              <li className="nav-item ms-lg-2">
                <Link className="btn btn-outline-light btn-sm" to="/login">
                  HRMS Login
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="bg-dark text-light py-5 mt-auto">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-3">
              <h5>MKS Vision</h5>
              <p className="text-secondary small">
                Louisville, KY &middot; Hyderabad &middot; Coimbatore
              </p>
            </div>
            <div className="col-md-3">
              <h6>Company</h6>
              <ul className="list-unstyled small">
                <li>
                  <Link className="text-secondary text-decoration-none" to="/about-us">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link className="text-secondary text-decoration-none" to="/careers">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link className="text-secondary text-decoration-none" to="/privacy-policy">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-md-6">
              <h6>Contact Us</h6>
              <ContactForm />
            </div>
          </div>
          <hr className="border-secondary" />
          <p className="text-secondary small mb-0">
            &copy; {new Date().getFullYear()} MKS Vision. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: "", last_name: "", number: "", email: "", comments: "" });
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      await submitContactForm(form);
      setStatus("sent");
      setForm({ name: "", last_name: "", number: "", email: "", comments: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="row g-2">
      <div className="col-6">
        <input
          className="form-control form-control-sm"
          placeholder="First name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div className="col-6">
        <input
          className="form-control form-control-sm"
          placeholder="Last name"
          value={form.last_name}
          onChange={(e) => setForm({ ...form, last_name: e.target.value })}
        />
      </div>
      <div className="col-6">
        <input
          className="form-control form-control-sm"
          placeholder="Phone"
          value={form.number}
          onChange={(e) => setForm({ ...form, number: e.target.value })}
        />
      </div>
      <div className="col-6">
        <input
          type="email"
          className="form-control form-control-sm"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>
      <div className="col-12">
        <textarea
          className="form-control form-control-sm"
          placeholder="Comments"
          rows={2}
          required
          value={form.comments}
          onChange={(e) => setForm({ ...form, comments: e.target.value })}
        />
      </div>
      <div className="col-12">
        <button className="btn btn-primary btn-sm" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Send"}
        </button>
        {status === "sent" && <span className="text-success ms-2 small">Thank you!</span>}
        {status === "error" && <span className="text-danger ms-2 small">Something went wrong.</span>}
      </div>
    </form>
  );
}
