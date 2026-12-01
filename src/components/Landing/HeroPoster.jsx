// client/src/components/Landing/HeroPoster.jsx
import React from 'react';

/**
 * Static SVG poster depicting an isometric stack of board cards.
 * Used as the instant LCP-friendly hero visual, before the 3D chunk loads,
 * and as the sole visual on reduced motion, mobile, or WebGL-unavailable devices.
 */
export default function HeroPoster({ className = '' }) {
  return (
    <svg
      viewBox="0 0 560 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Abstract isometric stack of TaskFlow board cards"
      className={`w-full h-auto select-none ${className}`}
    >
      {/* Subtle architectural base grid */}
      <g opacity="0.55">
        <line x1="60" y1="360" x2="500" y2="360" stroke="var(--color-border)" strokeWidth="1" />
        <line x1="100" y1="320" x2="460" y2="320" stroke="var(--color-border)" strokeWidth="1" />
        <line x1="140" y1="80" x2="140" y2="380" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="420" y1="60" x2="420" y2="360" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 4" />
      </g>

      {/* Back-most muted panel */}
      <g transform="translate(150, 56) skewY(-8)">
        <rect
          x="0"
          y="0"
          width="256"
          height="164"
          rx="14"
          fill="var(--color-surface-muted)"
          stroke="var(--color-border-strong)"
          strokeWidth="1.25"
        />
        <rect x="20" y="22" width="76" height="8" rx="4" fill="var(--color-border-strong)" />
        <rect x="20" y="42" width="164" height="6" rx="3" fill="var(--color-border)" />
      </g>

      {/* Second panel (primary tint) */}
      <g transform="translate(112, 108) skewY(-8)">
        <rect
          x="0"
          y="0"
          width="268"
          height="172"
          rx="14"
          fill="var(--color-primary-tint)"
          stroke="var(--color-border-strong)"
          strokeWidth="1.25"
        />
        <rect x="22" y="24" width="64" height="14" rx="7" fill="var(--color-primary)" opacity="0.18" />
        <rect x="22" y="52" width="176" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.4" />
        <rect x="22" y="70" width="132" height="6" rx="3" fill="var(--color-border-strong)" />
      </g>

      {/* Third panel (surface) */}
      <g transform="translate(182, 162) skewY(-8)">
        <rect
          x="0"
          y="0"
          width="264"
          height="168"
          rx="14"
          fill="var(--color-surface)"
          stroke="var(--color-border-strong)"
          strokeWidth="1.5"
        />
        <circle cx="30" cy="30" r="6" fill="var(--color-status-review)" opacity="0.8" />
        <rect x="46" y="25" width="88" height="10" rx="5" fill="var(--color-text-primary)" opacity="0.18" />
        <rect x="24" y="54" width="196" height="7" rx="3.5" fill="var(--color-border-strong)" />
        <rect x="24" y="70" width="144" height="7" rx="3.5" fill="var(--color-border)" />
        <rect x="24" y="114" width="68" height="18" rx="9" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1" />
        <rect x="102" y="114" width="54" height="18" rx="9" fill="var(--color-success-tint)" />
      </g>

      {/* Foreground primary-accented card */}
      <g transform="translate(96, 224) skewY(-8)">
        <rect
          x="0"
          y="0"
          width="272"
          height="152"
          rx="14"
          fill="var(--color-surface)"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
        />
        <rect x="22" y="22" width="54" height="16" rx="8" fill="var(--color-primary)" />
        <rect x="86" y="26" width="94" height="8" rx="4" fill="var(--color-text-primary)" opacity="0.75" />
        <rect x="22" y="56" width="212" height="7" rx="3.5" fill="var(--color-border-strong)" />
        <rect x="22" y="72" width="168" height="7" rx="3.5" fill="var(--color-border)" />
        <line x1="22" y1="102" x2="250" y2="102" stroke="var(--color-border)" strokeWidth="1" />
        <circle cx="32" cy="124" r="9" fill="var(--color-primary-tint)" stroke="var(--color-primary)" strokeWidth="1" />
        <circle cx="48" cy="124" r="9" fill="var(--color-surface-muted)" stroke="var(--color-border-strong)" strokeWidth="1" />
        <rect x="176" y="117" width="74" height="14" rx="7" fill="var(--color-primary-tint)" />
      </g>

      {/* Subtle floating dot particles */}
      <circle cx="88" cy="96" r="3" fill="var(--color-primary)" opacity="0.55" />
      <circle cx="468" cy="112" r="2.5" fill="var(--color-text-muted)" opacity="0.45" />
      <circle cx="486" cy="284" r="3.5" fill="var(--color-primary)" opacity="0.4" />
      <circle cx="72" cy="276" r="2.5" fill="var(--color-border-strong)" />
    </svg>
  );
}
