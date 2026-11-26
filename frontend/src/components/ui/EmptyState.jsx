import React from 'react';
import { PackageOpen } from 'lucide-react';
import Button from './Button';

/**
 * GasTrack Empty State Component.
 * Surfaces clean, friendly messages when tables, carts, or searches yield zero results.
 */
export function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are no records to display at this time.',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center text-center p-8 sm:p-12
        rounded-card border border-dashed border-onyx/20 bg-white/50
        ${className}
      `}
    >
      <div className="w-14 h-14 rounded-full bg-bone-200 flex items-center justify-center text-onyx-400 mb-4 shadow-xs">
        <Icon className="w-7 h-7 text-onyx-600" />
      </div>

      <h3 className="font-display text-xl tracking-wide uppercase text-onyx mb-1">
        {title}
      </h3>

      <p className="text-sm text-onyx-400 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
