import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * GasTrack Modal Dialog Component.
 * Features keyboard ESC support, backdrop click dismiss, and accessible ARIA attributes.
 */
export function Modal({
  isOpen,
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-md',
  showClose = true,
}) {
  const visible = isOpen !== undefined ? Boolean(isOpen) : Boolean(open);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && visible) {
        onClose?.();
      }
    };

    if (visible) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-onyx/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Positioner */}
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div
          className={`
            relative transform overflow-hidden rounded-card bg-white text-left shadow-xl transition-all
            w-full ${maxWidth} border border-onyx/10 my-8
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {(title || showClose) && (
            <div className="flex items-center justify-between border-b border-onyx/10 px-5 py-4">
              <div>
                {title && (
                  <h3 id="modal-title" className="font-display text-xl tracking-wide uppercase text-onyx">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="text-xs text-onyx-400 mt-0.5">{description}</p>
                )}
              </div>
              {showClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[6px] p-1.5 text-onyx-400 hover:text-onyx hover:bg-bone focus:outline-none focus:ring-2 focus:ring-honey"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          {/* Body Content */}
          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default Modal;
