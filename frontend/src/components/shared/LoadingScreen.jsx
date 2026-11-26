/**
 * Full-screen loading state used while the saved session is being validated.
 */

import React from 'react';
import { Loader2 } from 'lucide-react';
import { Logo } from './Logo';

export function LoadingScreen({ message = 'Checking your session…' }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bone px-6"
      role="status"
      aria-live="polite"
    >
      <Logo to={null} size="lg" subtitle="LPG STORE OPERATIONS" />

      <div className="flex items-center gap-2.5 rounded-full border border-onyx/10 bg-white px-4 py-2 text-sm font-medium text-onyx-500 shadow-soft">
        <Loader2 className="h-4 w-4 animate-spin text-fern" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}

export default LoadingScreen;

