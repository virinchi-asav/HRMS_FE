export default function Modal({ show, title, onClose, children, footer, size }) {
  if (!show) return null;

  return (
    <>
      <div className="modal show d-block" tabIndex={-1} role="dialog">
        <div className={`modal-dialog ${size ? `modal-${size}` : ""}`} role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose} />
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
