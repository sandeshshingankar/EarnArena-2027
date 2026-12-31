import React from 'react';
import { EARNARENA_BRAND_ASSETS } from '../data/earnArenaData';

interface EarnArenaFullLogoProps {
  className?: string;
  imgClassName?: string;
  alt?: string;
  loading?: 'eager' | 'lazy';
}

/**
 * Displays the official EarnArena transparent full logo (2170x725, ~3:1)
 * on a crisp white surface plate so its dark purple typography and tagline
 * ("SIDE INCOME MARATHON") retain exact original contrast on dark backgrounds.
 */
export function EarnArenaFullLogo({
  className = '',
  imgClassName = 'h-8 sm:h-9',
  alt = 'EarnArena — Side Income Marathon',
  loading = 'eager',
}: EarnArenaFullLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-white px-2.5 py-1.5 shadow-sm shrink-0 ${className}`}
    >
      <img
        src={EARNARENA_BRAND_ASSETS.fullLogoUrl}
        alt={alt}
        width={2170}
        height={725}
        loading={loading}
        decoding="async"
        className={`w-auto object-contain select-none block ${imgClassName}`}
      />
    </span>
  );
}

interface EarnArenaIconBadgeProps {
  className?: string;
  imgClassName?: string;
  alt?: string;
  roundedClass?: string;
  paddingClass?: string;
  decorative?: boolean;
}

/**
 * Displays the official EarnArena transparent octagon icon (1254x1254, 1:1)
 * preserving its exact original colors and aspect ratio on dark surfaces.
 */
export function EarnArenaIconBadge({
  className = 'w-10 h-10',
  imgClassName = 'w-full h-full',
  alt = 'EarnArena icon',
  roundedClass = 'rounded-lg',
  paddingClass = 'p-1',
  decorative = false,
}: EarnArenaIconBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center bg-white shadow-sm shrink-0 ${roundedClass} ${paddingClass} ${className}`}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <img
        src={EARNARENA_BRAND_ASSETS.iconUrl}
        alt={decorative ? '' : alt}
        width={1254}
        height={1254}
        loading="eager"
        decoding="async"
        className={`object-contain select-none block ${imgClassName}`}
      />
    </span>
  );
}
