import React from 'react';
import toast, { Toaster as HotToaster } from 'react-hot-toast';

/**
 * GasTrack Themed Toast Provider & Helper.
 * Configures toast notifications in alignment with the GasTrack brand palette.
 */
export function ToastProvider() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        className: 'rounded-card border shadow-card text-sm font-medium',
        style: {
          background: '#FFFFFF',
          color: '#0D0D0D',
          border: '1px solid rgba(13, 13, 13, 0.1)',
          padding: '12px 16px',
        },
        success: {
          iconTheme: {
            primary: '#14532D',
            secondary: '#FFFFFF',
          },
          style: {
            borderLeft: '4px solid #14532D',
          },
        },
        error: {
          iconTheme: {
            primary: '#C15A2B',
            secondary: '#FFFFFF',
          },
          style: {
            borderLeft: '4px solid #C15A2B',
          },
        },
      }}
    />
  );
}

export const showToast = {
  success: (msg) => toast.success(msg),
  error: (msg) => toast.error(msg),
  loading: (msg) => toast.loading(msg),
  dismiss: (id) => toast.dismiss(id),
};

export default ToastProvider;
