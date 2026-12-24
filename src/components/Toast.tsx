import { X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {message ? (
        <div className="toast-card" role="status">
          <span>{message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={onDismiss}
            aria-label="Tutup notifikasi"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
