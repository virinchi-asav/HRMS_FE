import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as clientsApi from "../../api/clients";
import Modal from "../../components/Modal";
import PageSpinner from "../../components/PageSpinner";
import Pagination from "../../components/Pagination";

const EMPTY = { firstname: "", lastname: "", email: "", organization: "" };

export default function ClientsList() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null=closed, {}=new, {...}=edit
  const [form, setForm] = useState(EMPTY);

  const { data, isLoading } = useQuery({
    queryKey: ["clients", page, search],
    queryFn: () => clientsApi.listClients({ page, size: 10, search: search || undefined }),
  });

  const saveMutation = useMutation({
    mutationFn: () => (editing?.id ? clientsApi.updateClient(editing.id, form) : clientsApi.createClient(form)),
    onSuccess: () => {
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => clientsApi.deleteClient(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => clientsApi.restoreClient(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  function openNew() {
    setForm(EMPTY);
    setEditing({});
  }

  function openEdit(client) {
    setForm({ firstname: client.firstname, lastname: client.lastname, email: client.email, organization: client.organization });
    setEditing(client);
  }

  const surveyBase = window.location.origin;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h4 className="mb-0">Clients</h4>
        <button className="btn btn-primary btn-sm" onClick={openNew}>
          <i className="bi bi-plus-lg me-1" />
          Add Client
        </button>
      </div>

      <input
        className="form-control mb-3"
        style={{ maxWidth: 320 }}
        placeholder="Search by name or email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
      />

      <div className="card shadow-sm">
        <div className="card-body">
          {isLoading ? (
            <PageSpinner />
          ) : (
            <>
              <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Organization</th>
                    <th>Survey Link</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.content?.map((c) => (
                    <tr key={c.id}>
                      <td>
                        {c.firstname} {c.lastname}
                      </td>
                      <td>{c.email}</td>
                      <td>{c.organization}</td>
                      <td className="small text-muted">
                        {surveyBase}/survey/{c.username}
                      </td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(c)}>
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => window.confirm("Delete this client?") && deleteMutation.mutate(c.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <Pagination page={page} totalPages={data?.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal
        show={!!editing}
        title={editing?.id ? "Edit Client" : "Add Client"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        <div className="row g-3">
          <div className="col-6">
            <label className="form-label">First Name</label>
            <input className="form-control" value={form.firstname} onChange={(e) => setForm({ ...form, firstname: e.target.value })} />
          </div>
          <div className="col-6">
            <label className="form-label">Last Name</label>
            <input className="form-control" value={form.lastname} onChange={(e) => setForm({ ...form, lastname: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Organization</label>
            <input className="form-control" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
