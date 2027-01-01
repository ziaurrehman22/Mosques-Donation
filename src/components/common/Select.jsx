export default function Select({ label, id, name, options = [], placeholder, error, required = false, className = '', ...props }) {
  const selectId = id || name;
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}{required && <span className="required">*</span>}
        </label>
      )}
      <select id={selectId} name={name} className={`form-control ${error ? 'error' : ''}`.trim()} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return <option key={val} value={val}>{lbl}</option>;
        })}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
