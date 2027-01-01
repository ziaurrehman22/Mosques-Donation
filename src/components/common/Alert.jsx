import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ALERT_ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function Alert({ variant = 'info', title, children, onClose, className = '' }) {
  const Icon = ALERT_ICONS[variant] || Info;
  return (
    <div className={`ui-alert ui-alert-${variant} ${className}`.trim()} role="alert">
      <Icon size={18} className="ui-alert-icon" aria-hidden="true" />
      <div className="ui-alert-content">
        {title && <strong className="ui-alert-title">{title}</strong>}
        <div className="ui-alert-text">{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          className="ui-alert-close"
          onClick={onClose}
          aria-label="Dismiss alert"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
