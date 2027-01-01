import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';
import Button from '../components/common/Button';

export const ConfirmContext = createContext(null);

const VARIANT_META = {
  danger: {
    icon: Trash2,
    iconBg: 'var(--color-danger-bg)',
    iconColor: 'var(--color-danger)',
    btnVariant: 'danger',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'var(--color-warning-bg)',
    iconColor: 'var(--color-warning)',
    btnVariant: 'gold',
  },
  primary: {
    icon: CheckCircle2,
    iconBg: 'var(--color-light-green)',
    iconColor: 'var(--color-primary)',
    btnVariant: 'primary',
  },
  info: {
    icon: Info,
    iconBg: 'var(--color-info-bg)',
    iconColor: 'var(--color-info)',
    btnVariant: 'primary',
  },
};

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const closeWith = useCallback((result) => {
    setDialog(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const confirm = useCallback((options = {}) => {
    if (resolverRef.current) {
      resolverRef.current(false);
    }
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        title: options.title || 'Are you sure?',
        message: options.message || 'Please confirm this action.',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        variant: options.variant || 'primary',
      });
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeWith(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, closeWith]);

  const meta = dialog ? VARIANT_META[dialog.variant] || VARIANT_META.primary : null;
  const Icon = meta?.icon || Info;

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      {dialog && (
        <div
          className="modal-backdrop confirm-backdrop"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-alert-title"
          aria-describedby="confirm-alert-message"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeWith(false);
          }}
        >
          <div className="modal-panel confirm-panel">
            <div className="confirm-body">
              <div
                className="confirm-icon-wrap"
                style={{ backgroundColor: meta.iconBg, color: meta.iconColor }}
              >
                <Icon size={24} />
              </div>
              <h3 id="confirm-alert-title" className="confirm-title">
                {dialog.title}
              </h3>
              <p id="confirm-alert-message" className="confirm-message">
                {dialog.message}
              </p>
            </div>
            <div className="confirm-footer">
              <Button variant="ghost" onClick={() => closeWith(false)}>
                {dialog.cancelText}
              </Button>
              <Button variant={meta.btnVariant} onClick={() => closeWith(true)} autoFocus>
                {dialog.confirmText}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
