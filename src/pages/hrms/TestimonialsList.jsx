import { useQuery } from "@tanstack/react-query";
import { listTestimonials } from "../../api/testimonials";
import PageSpinner from "../../components/PageSpinner";

export default function TestimonialsList() {
  const { data: testimonials, isLoading } = useQuery({ queryKey: ["testimonials"], queryFn: listTestimonials });

  return (
    <div>
      <h4 className="mb-3">Testimonials</h4>
      <div className="alert alert-secondary small">
        The testimonials table in the source system has no content fields beyond an ID
        and timestamps - this looks like an unfinished feature upstream rather than a
        bug to silently patch over. Once the business defines what a testimonial should
        actually contain (author, quote, rating?), this page and its API can be extended
        accordingly.
      </div>
      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : testimonials?.length === 0 ? (
            <p className="text-muted mb-0">No testimonials recorded yet.</p>
          ) : (
            <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {testimonials?.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.created_at ? new Date(t.created_at).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
