/**
 * Product image with a calm fallback.
 *
 * The seeded catalog has no photos, and staff photos live on the API origin
 * (/uploads/products/...). This component turns the stored path into a full URL
 * and shows a branded cylinder placeholder when there is no image or it fails
 * to load.
 */

import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { getProductPhotoUrl } from '@/utils/format';

export function ProductImage({
  src,
  alt = '',
  className = '',
  iconClassName = 'h-6 w-6 sm:h-8 sm:w-8',
}) {
  const url = getProductPhotoUrl(src);
  const [failedUrl, setFailedUrl] = useState(null);
  const showFallback = !url || failedUrl === url;

  if (showFallback) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-bone-100 via-bone-50 to-bone-200 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span
          className="pointer-events-none absolute -right-7 -top-7 h-24 w-24 rounded-full border border-onyx/5"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-9 -left-8 h-28 w-28 rounded-full border border-honey/30"
          aria-hidden="true"
        />
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-honey-600 shadow-sm">
          <Flame className={iconClassName} aria-hidden="true" />
        </span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={`object-cover ${className}`}
    />
  );
}

export default ProductImage;
