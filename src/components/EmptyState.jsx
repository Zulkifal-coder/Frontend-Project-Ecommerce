// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Link } from 'react-router-dom';

// C17: "Nothing here yet" with an action button.
export default function EmptyState({ title = 'Nothing here yet', message, actionLabel, to, onAction }) {
  return (
    <div className="empty card">
      <h2>{title}</h2>
      {message && <p className="muted">{message}</p>}
      {actionLabel && to && <Link to={to} className="btn btn-primary">{actionLabel}</Link>}
      {actionLabel && onAction && <button type="button" className="btn btn-primary" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}
