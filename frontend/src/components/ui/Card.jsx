import React from 'react';

/**
 * GasTrack Card Component.
 * Styled as crisp white on bone with a subtle onyx/10 border and soft shadow.
 */
export function Card({ children, className = '', onClick, hover = false, ...props }) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-card border border-onyx/10 shadow-soft text-onyx
        ${hover ? 'transition-all duration-150 hover:shadow-card hover:border-onyx/20 cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={`p-4 sm:p-5 border-b border-onyx/5 flex items-center justify-between ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3 className={`font-display text-lg sm:text-xl tracking-wide uppercase text-onyx ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={`text-xs text-onyx-400 mt-0.5 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={`p-4 sm:p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div className={`p-4 sm:p-5 border-t border-onyx/5 bg-bone/30 rounded-b-card flex items-center justify-between ${className}`} {...props}>
      {children}
    </div>
  );
}

export default Card;
