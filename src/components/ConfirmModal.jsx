import Modal from "./Modal";

export default function ConfirmModal({ show, title = "Please confirm", message, error, onConfirm, onCancel, busy }) {
  return (
    <Modal
      show={show}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Working..." : "Confirm"}
          </button>
        </>
      }
    >
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <p className="mb-0">{message}</p>
    </Modal>
  );
}
