import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * GasTrack Reusable Button Component.
 * Supports primary (onyx), success (fern for money actions), secondary (outline),
 * danger (rust), ghost, and link variants with standard honey focus rings.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = '',
  icon: Icon,
  iconPosition = 'left',
  onClick,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-[6px] select-none focus:outline-none focus:ring-2 focus:ring-honey focus:ring-offset-2 focus:ring-offset-bone disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

  const variants = {
    // Primary brand button (dark onyx)
    primary:
      'bg-onyx text-bone hover:bg-onyx-800 active:bg-onyx-950 shadow-sm',
    // Main "money" action button (green fern)
    success:
      'bg-fern text-white font-semibold hover:bg-fern-700 active:bg-fern-900 shadow-sm',
    // Secondary outline button
    secondary:
      'border border-onyx/20 text-onyx bg-white hover:bg-onyx/5 active:bg-onyx/10',
    // Outline button alias
    outline:
      'border border-onyx/20 text-onyx bg-white hover:bg-onyx/5 active:bg-onyx/10',
    // Danger / destructive button (rust)
    danger:
      'bg-rust text-white font-bold hover:bg-rust-700 active:bg-rust-800 shadow-sm',
    // Ghost button (subtle hover)
    ghost:
      'bg-transparent text-onyx hover:bg-onyx/10 active:bg-onyx/15',
    // Slate link button
    link:
      'bg-transparent text-slate underline-offset-4 hover:underline p-0 h-auto',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-8',
    md: 'text-sm px-4 py-2 gap-2 h-10',
    lg: 'text-base px-6 py-2.5 gap-2.5 h-12',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        variant !== 'link' ? sizes[size] : ''
      } ${widthStyle} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
}

export default Button;
