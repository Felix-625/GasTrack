import React from 'react';

/**
 * GasTrack Styled Table Components.
 * Optimized for desktop tables, staff lists, and inventory grids.
 */
export function Table({ children, className = '', ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-card border border-onyx/10 bg-white shadow-soft">
      <table className={`w-full text-left text-sm text-onyx divide-y divide-onyx/10 ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children, className = '', ...props }) {
  return (
    <thead className={`bg-bone-100 text-xs uppercase font-semibold text-onyx tracking-wider ${className}`} {...props}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className = '', ...props }) {
  return (
    <tbody className={`divide-y divide-onyx/5 bg-white ${className}`} {...props}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, className = '', hover = true, highlight = false, ...props }) {
  return (
    <tr
      className={`
        transition-colors duration-100
        ${highlight ? 'bg-honey/10' : ''}
        ${hover ? 'hover:bg-bone-50' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className = '', ...props }) {
  return (
    <th scope="col" className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-onyx ${className}`} {...props}>
      {children}
    </th>
  );
}

export function TableCell({ children, className = '', ...props }) {
  return (
    <td className={`px-4 py-3.5 text-sm text-onyx align-middle ${className}`} {...props}>
      {children}
    </td>
  );
}

export default Table;
