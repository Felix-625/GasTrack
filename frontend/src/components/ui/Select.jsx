import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * GasTrack Select Component.
 * ForwardRef compatible with react-hook-form.
 */
export const Select = forwardRef(function Select(
  {
    label,
    error,
    helperText,
    id,
    name,
    children,
    options = [],
    placeholder = 'Select an option...',
    disabled = false,
    required = false,
    className = '',
    ...props
  },
  ref
) {
  const selectId = id || name || `select-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full text-left">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-onyx uppercase tracking-wider mb-1.5"
        >
          {label}
          {required && <span className="text-rust ml-1 font-bold">*</span>}
        </label>
      )}

      <div className="relative rounded-[6px]">
        <select
          ref={ref}
          id={selectId}
          name={name}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={`
            w-full appearance-none rounded-[6px] bg-white text-onyx text-sm px-3.5 py-2.5 pr-10
            border transition-colors duration-150 cursor-pointer
            focus:outline-none focus:ring-2 focus:ring-honey focus:border-onyx
            disabled:bg-bone-200 disabled:text-onyx-400 disabled:cursor-not-allowed
            ${error ? 'border-rust text-rust focus:ring-rust' : 'border-onyx/20 hover:border-onyx/40'}
            ${className}
          `}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-onyx-400">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      {error && (
        <p id={`${selectId}-error`} className="mt-1.5 text-xs font-medium text-rust flex items-center gap-1">
          <span>●</span> {error}
        </p>
      )}

      {!error && helperText && (
        <p className="mt-1 text-xs text-onyx-400">{helperText}</p>
      )}
    </div>
  );
});

export default Select;
