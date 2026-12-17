// Name: YOUR NAME | Reg No: YOUR-REG-NO
// C13: every API call shows loading, error with Retry, or the content. Never a blank screen.
export default function Status({ status, error, onRetry, loadingText = 'Loading...', children }) {
  if (status === 'idle' || status === 'loading') {
    return (
      <div className="status" role="status" aria-busy="true">
        <span className="spinner" aria-hidden="true" /> {loadingText}
      </div>
    );
  }
  if (status === 'failed') {
    return (
      <div className="status status-error" role="alert">
        <p>{error?.message || 'Something went wrong. Please try again.'}</p>
        {onRetry && <button type="button" className="btn" onClick={onRetry}>Retry</button>}
      </div>
    );
  }
  return children;
}
