// Name: YOUR NAME | Reg No: YOUR-REG-NO
// Shows the toast messages. aria-live makes screen readers read new messages.
export default function ToastHost({ toasts, onDismiss }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} role={t.type === 'error' ? 'alert' : 'status'}>
          <span className="toast-text">{t.message}</span>
          {t.actionLabel && (
            <button type="button" className="btn btn-small" onClick={() => { t.onAction?.(); onDismiss(t.id); }}>
              {t.actionLabel}
            </button>
          )}
          <button type="button" className="toast-close" aria-label="Dismiss message" onClick={() => onDismiss(t.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
