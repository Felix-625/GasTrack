/**
 * Accessible quantity stepper.
 *
 * `editable={false}` is used in the cart, where every change is saved to the
 * API immediately, so the number can only move through the +/- buttons.
 */

import React from 'react';
import { Minus, Plus } from 'lucide-react';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  editable = true,
  label = 'Quantity',
  className = '',
}) {
  const clamp = (next) => Math.min(max, Math.max(min, next));

  const buttonClass =
    'flex h-9 w-9 shrink-0 items-center justify-center text-onyx transition-colors hover:bg-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey disabled:cursor-not-allowed disabled:text-onyx-300 disabled:hover:bg-transparent';

  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-[6px] border border-onyx/15 bg-white ${
        disabled ? 'opacity-60' : ''
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        className={buttonClass}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      {editable ? (
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          aria-label={label}
          disabled={disabled}
          onChange={(event) => {
            const parsed = Number.parseInt(event.target.value, 10);
            onChange(Number.isNaN(parsed) ? min : clamp(parsed));
          }}
          onBlur={() => onChange(clamp(value))}
          className="h-9 w-10 border-0 bg-transparent p-0 text-center text-sm font-semibold text-onyx focus:outline-none disabled:cursor-not-allowed"
        />
      ) : (
        <span
          className="flex h-9 w-10 items-center justify-center text-sm font-semibold tabular-nums text-onyx"
          aria-live="polite"
          aria-label={`${label}: ${value}`}
        >
          {value}
        </span>
      )}

      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        className={buttonClass}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export default QuantityStepper;
