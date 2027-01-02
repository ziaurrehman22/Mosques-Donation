import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { generateId } from '../utils/currency';

export const ToastContext = createContext(null);

const TOAST_ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

// Importance-based durations: minor info dismisses quickly; errors/warnings stay longer.
const DEFAULT_DURATIONS = {
  info: 2200,
  success: 3200,
  warning: 5200,
  error: 7000,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const removeToast = useCallback((id) => {
    if (timersRef.current[id]) {
      window.clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration) => {
    const id = generateId('toast');
    const resolvedDuration = typeof duration === 'number'
      ? duration
      : (DEFAULT_DURATIONS[type] || DEFAULT_DURATIONS.info);

    setToasts((prev) => {
      const next = [...prev.slice(-3), { id, message, type, duration: resolvedDuration }];
      return next;
    });

    timersRef.current[id] = window.setTimeout(() => {
      delete timersRef.current[id];
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, resolvedDuration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => {
          const Icon = TOAST_ICONS[toast.type] || Info;
          return (
            <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
              <Icon size={18} className="toast-icon" />
              <span className="toast-message">{toast.message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => removeToast(toast.id)}
                aria-label="Close alert"
              >
                <X size={15} />
              </button>
              <span
                className="toast-progress"
                style={{ animationDuration: `${toast.duration}ms` }}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
