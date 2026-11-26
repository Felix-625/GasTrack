import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

/**
 * GasTrack Confirmation Dialog Component.
 * Used for critical user actions (Cancel Order, Mark Delivered, Remove Item).
 */
export function ConfirmDialog({
  isOpen,
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger', // 'danger' | 'success' | 'primary'
  confirmVariant,
  loading = false,
}) {
  const visible = isOpen !== undefined ? Boolean(isOpen) : Boolean(open);
  const dialogMessage = message || description || 'This action cannot be undone.';
  const effectiveVariant = confirmVariant || variant || 'danger';

  const iconConfig = {
    danger: {
      Icon: AlertTriangle,
      colorClass: 'text-rust bg-rust/10',
      btnVariant: 'danger',
    },
    success: {
      Icon: CheckCircle2,
      colorClass: 'text-fern bg-fern/10',
      btnVariant: 'success',
    },
    primary: {
      Icon: Info,
      colorClass: 'text-slate bg-slate/10',
      btnVariant: 'primary',
    },
  }[effectiveVariant] || {
    Icon: AlertTriangle,
    colorClass: 'text-rust bg-rust/10',
    btnVariant: 'danger',
  };

  const { Icon, colorClass, btnVariant } = iconConfig;

  return (
    <Modal isOpen={visible} onClose={onClose} maxWidth="max-w-md" showClose={!loading}>
      <div className="flex items-start gap-4">
        <div className={`p-2.5 rounded-full shrink-0 ${colorClass}`}>
          <Icon className="w-6 h-6" />
        </div>

        <div className="flex-1">
          <h4 className="font-display text-xl tracking-wide uppercase text-onyx mb-1.5">
            {title}
          </h4>
          <p className="text-sm text-onyx-500 leading-relaxed">
            {dialogMessage}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-onyx/10">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelText}
        </Button>
        <Button variant={btnVariant} onClick={onConfirm} loading={loading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
