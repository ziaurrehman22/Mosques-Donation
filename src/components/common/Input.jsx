export default function Input({ label, id, name, error, hint, required = false, className = '', ...props }) {
  const inputId = id || name;
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}{required && <span className="required">*</span>}
        </label>
      )}
      <input id={inputId} name={name} className={`form-control ${error ? 'error' : ''}`.trim()} {...props} />
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
}
