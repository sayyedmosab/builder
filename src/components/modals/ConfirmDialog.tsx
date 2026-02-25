import React from 'react';
import { FiAlertTriangle } from 'react-icons/fi';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'حذف',
  cancelLabel = 'إلغاء',
  onConfirm,
  onCancel,
  danger = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div
        className="rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4"
        style={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border-default)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2.5 rounded-xl ${danger ? 'bg-red-500/20' : ''}`} style={{ backgroundColor: danger ? undefined : 'var(--color-accent-subtle)' }}>
            <FiAlertTriangle className={danger ? 'text-red-400' : ''} style={{ color: danger ? undefined : 'var(--color-accent-hover)' }} size={22} />
          </div>
          <h3 className="text-white text-lg font-bold">{title}</h3>
        </div>
        <p className="text-base mb-6 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{message}</p>
        <div className="flex justify-end gap-3">
          <button
            className="px-5 py-2.5 text-sm rounded-xl transition-colors font-medium"
            style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-text-secondary)' }}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            className={`px-5 py-2.5 text-sm text-white rounded-xl transition-colors font-bold ${
              danger ? 'bg-red-600 hover:bg-red-700' : ''
            }`}
            style={{ backgroundColor: danger ? undefined : 'var(--color-accent)' }}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
