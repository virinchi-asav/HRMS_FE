import PageHero from "../../components/PageHero";

export default function AboutUs() {
  return (
    <div>
      <PageHero title="About Us" subtitle="Two decades of engineering excellence." />
      <div className="container py-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6">
            <h2>Who We Are</h2>
            <p className="text-muted">
              MKS Vision is a global technology and engineering services company,
              headquartered with delivery centers across the US and India. We help our
              clients modernize their technology stack, streamline operations, and build
              products that scale.
            </p>
            <p className="text-muted">
              Our teams combine deep domain expertise with modern engineering practices
              to deliver measurable outcomes for our partners.
            </p>
          </div>
          <div className="col-lg-6">
            <div className="row g-3 text-center">
              {[
                ["20+", "Years of Experience"],
                ["500+", "Projects Delivered"],
                ["3", "Global Offices"],
                ["1000+", "Team Members"],
              ].map(([stat, label]) => (
                <div className="col-6" key={label}>
                  <div className="border rounded p-4">
                    <div className="display-6 fw-bold text-primary">{stat}</div>
                    <div className="text-muted small">{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
