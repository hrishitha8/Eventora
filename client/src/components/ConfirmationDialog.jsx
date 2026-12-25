import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
    <div className="flex items-start gap-3.5">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
          variant === 'danger'
            ? 'border-rose-500/30 bg-rose-500/15 text-rose-400'
            : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
        }`}
      >
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm leading-relaxed text-slate-300">{message}</p>
    </div>
    <div className="mt-6 flex items-center justify-end gap-3">
      <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={loading}
        className={variant === 'danger' ? 'btn-danger bg-rose-500/20' : 'btn-primary'}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmationDialog;
