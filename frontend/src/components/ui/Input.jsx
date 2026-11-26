import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * GasTrack Form Input Component.
 * ForwardRef compatible with react-hook-form.
 * Features label, error message, helper text, left/right icons, and show/hide password toggle.
 */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    type = 'text',
    id,
    name,
    placeholder,
    disabled = false,
    required = false,
    className = '',
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name || `input-${Math.random().toString(36).substr(2, 9)}`;
  const isPassword = type === 'password';
  const computedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="w-full text-left">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-onyx uppercase tracking-wider mb-1.5"
        >
          {label}
          {required && <span className="text-rust ml-1 font-bold">*</span>}
        </label>
      )}

      <div className="relative rounded-[6px]">
        {LeftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-onyx-400">
            <LeftIcon className="w-4 h-4" />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          name={name}
          type={computedType}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`
            w-full rounded-[6px] bg-white text-onyx text-sm px-3.5 py-2.5
            border transition-colors duration-150
            placeholder:text-onyx-400
            focus:outline-none focus:ring-2 focus:ring-honey focus:border-onyx
            disabled:bg-bone-200 disabled:text-onyx-400 disabled:cursor-not-allowed
            ${LeftIcon ? 'pl-10' : ''}
            ${RightIcon || isPassword ? 'pr-10' : ''}
            ${error ? 'border-rust text-rust focus:ring-rust' : 'border-onyx/20 hover:border-onyx/40'}
            ${className}
          `}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-onyx-400 hover:text-onyx focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}

        {!isPassword && RightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-onyx-400">
            <RightIcon className="w-4 h-4" />
          </div>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs font-medium text-rust flex items-center gap-1">
          <span>●</span> {error}
        </p>
      )}

      {!error && helperText && (
        <p className="mt-1 text-xs text-onyx-400">{helperText}</p>
      )}
    </div>
  );
});

export default Input;
