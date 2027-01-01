export default function Button({ children, variant = 'primary', size = '', className = '', type = 'button', ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
