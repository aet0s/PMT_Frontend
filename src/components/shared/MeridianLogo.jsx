import React from 'react';

/**
 * Meridian geometric brand mark (from logo/icon_only_svg/screen.svg).
 *
 * Variants:
 * - "brand":   currentColor (navy/white depending on theme) + #2563EB cobalt accent
 * - "onPrimary": crisp white + soft sky-blue (#93C5FD) for placement inside bg-primary badges
 * - "mono":    single-tone currentColor
 */
export function MeridianLogoMark({ size = 20, variant = 'brand', className = '' }) {
  const firstBarFill = variant === 'onPrimary' ? '#FFFFFF' : 'currentColor';
  const secondBarFill =
    variant === 'onPrimary'
      ? '#93C5FD'
      : variant === 'mono'
        ? 'currentColor'
        : '#2563EB';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g transform="translate(8, 16)">
        <path d="M0 32L11 8H26L15 32H0Z" fill={firstBarFill} />
        <path d="M22 24L33 0H48L37 24H22Z" fill={secondBarFill} />
      </g>
    </svg>
  );
}

export default MeridianLogoMark;
