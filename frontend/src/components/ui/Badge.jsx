import React from 'react';
import { Truck, CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react';

/**
 * GasTrack Badge Component.
 * Supports status badges, stock badges, and generic colored tags.
 * Ensures WCAG AA compliance (always onyx text on honey, never white).
 */
export function Badge({
  children,
  variant = 'neutral',
  status,
  stockStatus,
  size = 'md',
  className = '',
  icon: CustomIcon,
}) {
  let computedVariant = variant;
  let IconComponent = CustomIcon;

  // Map Order Status to Brand Styles
  if (status) {
    const s = String(status).toLowerCase();
    if (s === 'pending') {
      computedVariant = 'pending';
      IconComponent = IconComponent || Clock;
    } else if (s === 'confirmed') {
      computedVariant = 'confirmed';
      IconComponent = IconComponent || CheckCircle2;
    } else if (s === 'out_for_delivery' || s === 'out for delivery') {
      computedVariant = 'out_for_delivery';
      IconComponent = IconComponent || Truck;
    } else if (s === 'delivered') {
      computedVariant = 'delivered';
      IconComponent = IconComponent || CheckCircle2;
    } else if (s === 'cancelled' || s === 'canceled') {
      computedVariant = 'cancelled';
      IconComponent = IconComponent || XCircle;
    }
  }

  // Map Stock Status to Brand Styles
  if (stockStatus) {
    const st = String(stockStatus).toLowerCase();
    if (st === 'in_stock' || st === 'in stock') {
      computedVariant = 'in_stock';
    } else if (st === 'low_stock' || st === 'low stock') {
      computedVariant = 'low_stock';
      IconComponent = IconComponent || AlertTriangle;
    } else if (st === 'out_of_stock' || st === 'out of stock') {
      computedVariant = 'out_of_stock';
      IconComponent = IconComponent || XCircle;
    }
  }

  const variantStyles = {
    // Order Status Tokens
    pending: 'bg-honey text-onyx font-semibold shadow-xs',
    confirmed: 'bg-slate text-white font-medium',
    out_for_delivery: 'border border-slate text-slate bg-slate/10 font-medium',
    delivered: 'bg-fern text-white font-semibold',
    cancelled: 'bg-rust text-white font-bold',

    // Stock Tokens
    in_stock: 'bg-fern text-white font-medium',
    low_stock: 'bg-honey text-onyx font-semibold',
    out_of_stock: 'bg-rust text-white font-bold',

    // Direct Colors
    neutral: 'bg-onyx/10 text-onyx font-medium',
    honey: 'bg-honey text-onyx font-semibold',
    fern: 'bg-fern text-white font-medium',
    rust: 'bg-rust text-white font-bold',
    slate: 'bg-slate text-white font-medium',
    onyx: 'bg-onyx text-bone font-medium',
  };

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 tracking-wide',
    md: 'text-xs px-2.5 py-1 gap-1.5 tracking-wider',
    lg: 'text-sm px-3.5 py-1.5 gap-2 tracking-wider',
  };

  return (
    <span
      className={`inline-flex items-center justify-center uppercase rounded-full select-none ${
        variantStyles[computedVariant] || variantStyles.neutral
      } ${sizeStyles[size]} ${className}`}
    >
      {IconComponent && <IconComponent className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
