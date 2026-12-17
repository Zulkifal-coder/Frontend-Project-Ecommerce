// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import ToastHost from '../components/ToastHost';

const ToastContext = createContext(null);
let nextToastId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  // show({ type: 'success' | 'error' | 'info', message, actionLabel?, onAction?, duration? })
  const show = useCallback((toast) => {
    const id = nextToastId++;
    setToasts((list) => [...list, { type: 'info', duration: 6000, ...toast, id }]);
    const duration = toast.duration ?? 6000;
    if (duration > 0) setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastHost toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
