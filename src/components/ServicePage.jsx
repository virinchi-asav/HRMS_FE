import PageHero from "./PageHero";

export default function ServicePage({ title, subtitle, offerings }) {
  return (
    <div>
      <PageHero title={title} subtitle={subtitle} />
      <div className="container py-5">
        <div className="row g-4">
          {offerings.map((offering) => (
            <div className="col-md-6 col-lg-4" key={offering.title}>
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <div className="text-primary mb-2">
                    <i className={`bi ${offering.icon} fs-3`} />
                  </div>
                  <h5 className="card-title">{offering.title}</h5>
                  <p className="card-text text-muted small">{offering.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
