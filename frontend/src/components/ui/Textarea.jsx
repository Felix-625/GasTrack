import React, { forwardRef } from 'react';

/**
 * GasTrack Textarea Component.
 * ForwardRef compatible with react-hook-form. Used for delivery addresses
 * and longer notes.
 */
export const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    id,
    name,
    rows = 3,
    required = false,
    className = '',
    ...props
  },
  ref
) {
  const textareaId = id || name || `textarea-${Math.random().toString(36).slice(2, 11)}`;

  return (
    <div className="w-full text-left">
      {label && (
        <label
          htmlFor={textareaId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-onyx"
        >
          {label}
          {required && <span className="ml-1 font-bold text-rust">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        name={name}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        className={`
          w-full resize-y rounded-[6px] border bg-white px-3.5 py-2.5 text-sm text-onyx
          transition-colors duration-150 placeholder:text-onyx-400
          focus:outline-none focus:ring-2 focus:ring-honey focus:border-onyx
          disabled:cursor-not-allowed disabled:bg-bone-200 disabled:text-onyx-400
          ${error ? 'border-rust text-rust focus:ring-rust' : 'border-onyx/20 hover:border-onyx/40'}
          ${className}
        `}
        {...props}
      />

      {error && (
        <p id={`${textareaId}-error`} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rust">
          <span aria-hidden="true">●</span> {error}
        </p>
      )}

      {!error && helperText && <p className="mt-1 text-xs text-onyx-400">{helperText}</p>}
    </div>
  );
});

export default Textarea;
