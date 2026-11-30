import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Hapus',
  loading = false,
}) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
    <div className="flex items-start gap-4">
      <div className="rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-900/30 dark:text-red-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
        Batal
      </button>
      <button type="button" onClick={onConfirm} className="btn-danger" disabled={loading}>
        {loading ? 'Memproses...' : confirmLabel}
      </button>
    </div>
  </Modal>
);
