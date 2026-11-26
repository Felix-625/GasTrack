/**
 * GasTrack wordmark.
 *
 * The flame sits in a honey tile (onyx icon) and the name uses the condensed
 * display font. `variant="light"` is for the dark onyx sidebar/header.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

const SIZES = {
  sm: { tile: 'h-8 w-8 rounded-[6px]', icon: 'h-4 w-4', text: 'text-xl', gap: 'gap-2' },
  md: { tile: 'h-9 w-9 rounded-[7px]', icon: 'h-5 w-5', text: 'text-2xl', gap: 'gap-2.5' },
  lg: { tile: 'h-12 w-12 rounded-[8px]', icon: 'h-6 w-6', text: 'text-3xl', gap: 'gap-3' },
};

export function Logo({
  to = '/',
  variant = 'dark',
  size = 'md',
  subtitle,
  className = '',
}) {
  const sizing = SIZES[size] || SIZES.md;
  const isLight = variant === 'light';

  const content = (
    <>
      <span
        className={`${sizing.tile} flex shrink-0 items-center justify-center bg-honey text-onyx shadow-sm`}
        aria-hidden="true"
      >
        <Flame className={`${sizing.icon} fill-onyx`} strokeWidth={1.75} />
      </span>

      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`font-display ${sizing.text} uppercase tracking-[0.09em] ${
            isLight ? 'text-bone' : 'text-onyx'
          }`}
        >
          GasTrack
        </span>
        {subtitle && (
          <span
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
              isLight ? 'text-bone/55' : 'text-onyx-400'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </>
  );

  const classes = `inline-flex items-center ${sizing.gap} rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 ${
    isLight ? 'focus-visible:ring-offset-onyx' : 'focus-visible:ring-offset-bone'
  } ${className}`;

  if (!to) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link to={to} className={classes} aria-label="GasTrack home">
      {content}
    </Link>
  );
}

export default Logo;

