import React from 'react';

/**
 * GasTrack Tabs Component.
 * Supports pill and underline variants with honey accents.
 */
export function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = 'pills',
  className = '',
}) {
  return (
    <div
      className={`flex items-center gap-1.5 overflow-x-auto pb-1 select-none ${
        variant === 'line' ? 'border-b border-onyx/10' : 'bg-bone-200 p-1 rounded-[8px]'
      } ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        if (variant === 'line') {
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`
                px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-150 border-b-2 -mb-[2px]
                focus:outline-none focus:ring-2 focus:ring-honey
                ${
                  isActive
                    ? 'border-honey text-onyx font-bold'
                    : 'border-transparent text-onyx-400 hover:text-onyx hover:border-onyx/30'
                }
              `}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive ? 'bg-onyx text-bone' : 'bg-onyx/10 text-onyx'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        }

        // Default 'pills' variant
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`
              px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-[6px] transition-all duration-150 shrink-0
              focus:outline-none focus:ring-2 focus:ring-honey
              ${
                isActive
                  ? 'bg-onyx text-bone shadow-xs font-bold'
                  : 'text-onyx-400 hover:text-onyx hover:bg-bone-100'
              }
            `}
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span
                className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] ${
                  isActive ? 'bg-honey text-onyx' : 'bg-onyx/10 text-onyx'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
