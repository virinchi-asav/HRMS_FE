export default function StarRating({ label, value, onChange }) {
  return (
    <div className="mb-3">
      <label className="form-label d-block">{label}</label>
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <i
            key={n}
            className={`bi ${n <= value ? "bi-star-fill text-warning" : "bi-star"} fs-4 me-1 cursor-pointer`}
            onClick={() => onChange(n)}
            role="button"
          />
        ))}
      </div>
    </div>
  );
}
