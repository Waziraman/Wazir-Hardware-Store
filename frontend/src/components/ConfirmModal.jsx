import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({ record, label, onCancel, onConfirm, busy }) {
  if (!record) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="confirm-card" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <button className="modal-close" onClick={onCancel} aria-label="Close"><X size={18} /></button>
        <div className="confirm-icon"><AlertTriangle size={23} /></div>
        <h2 id="delete-title">Delete this {label.toLowerCase()}?</h2>
        <p><strong>{record.name || record.order_number || record.purchase_number || record.reference || `#${record.id}`}</strong> will be permanently removed. This action cannot be undone.</p>
        <div className="modal-actions"><button className="button button-muted" onClick={onCancel}>Keep record</button><button className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? "Deleting…" : "Delete record"}</button></div>
      </section>
    </div>
  );
}
