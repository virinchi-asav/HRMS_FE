import { Link } from "react-router-dom";

const INDUSTRIES = [
  "Manufacturing",
  "Healthcare",
  "Retail & E-commerce",
  "Banking & Finance",
  "Logistics",
  "Energy & Utilities",
];

const SERVICES = [
  {
    title: "Information Technology",
    description: "Application development, cloud migration, and managed IT services.",
    to: "/information-technology",
  },
  {
    title: "Digital Services",
    description: "IoT, RPA, and technology modernization for the connected enterprise.",
    to: "/digital-services",
  },
  {
    title: "Engineering Services",
    description: "Product engineering, CAD/CAM, and lifecycle support.",
    to: "/engineering-service",
  },
];

export default function Home() {
  return (
    <div>
      <div className="bg-dark text-white py-5">
        <div className="container py-5 text-center">
          <h1 className="display-4 fw-bold">Engineering the Future, Together</h1>
          <p className="lead col-lg-8 mx-auto text-white-50">
            MKS Vision partners with global enterprises to deliver IT, digital, and
            engineering services that accelerate transformation.
          </p>
          <Link to="/careers" className="btn btn-primary btn-lg mt-3">
            Explore Careers
          </Link>
        </div>
      </div>

      <section className="container py-5">
        <h2 className="text-center mb-4">What We Do</h2>
        <div className="row g-4">
          {SERVICES.map((service) => (
            <div className="col-md-4" key={service.title}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{service.title}</h5>
                  <p className="card-text text-muted">{service.description}</p>
                  <Link to={service.to} className="stretched-link small">
                    Learn more &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-light py-5">
        <div className="container">
          <h2 className="text-center mb-4">Industries We Serve</h2>
          <div className="row g-3 text-center">
            {INDUSTRIES.map((industry) => (
              <div className="col-6 col-md-4 col-lg-2" key={industry}>
                <div className="border rounded p-3 bg-white h-100 d-flex align-items-center justify-content-center">
                  <span className="fw-semibold small">{industry}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
