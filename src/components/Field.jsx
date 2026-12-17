// Name: YOUR NAME | Reg No: YOUR-REG-NO
// One form field: label + control + error message. Used by every form (C7, C15).
// `as` can be 'input' (default), 'select' or 'textarea'.
export default function Field({ id, label, error, hint, as = 'input', children, ...props }) {
  const Tag = as;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={id} aria-invalid={error ? 'true' : undefined} aria-describedby={describedBy} {...props}>
        {children}
      </Tag>
      {hint && !error && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
