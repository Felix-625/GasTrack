import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * GasTrack Slide-Over Drawer Component.
 * Slides in from the right edge for detailed inspection, edit forms, and mobile menus.
 */
export function Drawer({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-md',
  footer,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-onyx/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div
          className={`w-screen ${maxWidth} transform bg-white shadow-2xl transition-transform duration-300 ease-in-out border-l border-onyx/10 flex flex-col`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-onyx/10 px-5 py-4">
            <div>
              <h3 id="drawer-title" className="font-display text-xl tracking-wide uppercase text-onyx">
                {title}
              </h3>
              {description && (
                <p className="text-xs text-onyx-400 mt-0.5">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-[6px] p-1.5 text-onyx-400 hover:text-onyx hover:bg-bone focus:outline-none focus:ring-2 focus:ring-honey"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-5">{children}</div>

          {/* Optional Footer */}
          {footer && (
            <div className="border-t border-onyx/10 bg-bone/30 p-4 flex items-center justify-end gap-3">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Drawer;
