export default function PageHero({ title, subtitle }) {
  return (
    <div className="bg-primary bg-gradient text-white py-5">
      <div className="container py-4 text-center">
        <h1 className="fw-bold">{title}</h1>
        {subtitle && <p className="lead mb-0">{subtitle}</p>}
      </div>
    </div>
  );
}
