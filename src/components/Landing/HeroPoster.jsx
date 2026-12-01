// client/src/components/Landing/HeroPoster.jsx
// Crisp static SVG isometric stack + floating UI fragments matching the Stitch hero composition.
// Serves as the instant first-paint poster and the permanent fallback on mobile/reduced-motion/no-WebGL.
import React from 'react';

export default function HeroPoster({ hiddenForWebGL = false }) {
  return (
    <div
      className={`relative w-full h-full min-h-[380px] sm:min-h-[420px] flex items-center justify-center transition-opacity duration-300 ${
        hiddenForWebGL ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle drifting dots */}
      <span className="absolute top-8 left-10 w-1.5 h-1.5 rounded-full bg-primary opacity-30" aria-hidden="true" />
      <span className="absolute top-20 right-8 w-2 h-2 rounded-full bg-border-strong" aria-hidden="true" />
      <span className="absolute bottom-14 left-6 w-2 h-2 rounded-full bg-primary opacity-25" aria-hidden="true" />
      <span className="absolute bottom-24 right-12 w-1.5 h-1.5 rounded-full bg-text-muted opacity-30" aria-hidden="true" />

      {/* Isometric Stack of 5 Thin Rounded Panels (Pure SVG) */}
      <svg
        viewBox="0 0 360 360"
        className="w-72 h-72 sm:w-80 sm:h-80 select-none"
        aria-hidden="true"
      >
        <defs>
          <filter id="tf-iso-shadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="rgb(15, 23, 42)" floodOpacity="0.06" />
          </filter>
        </defs>

        {/* Layer 1 (Bottom) */}
        <g transform="translate(180 242) scale(1 0.58) rotate(-45)" filter="url(#tf-iso-shadow)">
          <rect
            x="-76"
            y="-56"
            width="152"
            height="112"
            rx="14"
            fill="var(--color-surface-muted)"
            stroke="var(--color-border)"
            strokeWidth="1.5"
          />
        </g>

        {/* Layer 2 */}
        <g transform="translate(180 214) scale(1 0.58) rotate(-45)" filter="url(#tf-iso-shadow)">
          <rect
            x="-76"
            y="-56"
            width="152"
            height="112"
            rx="14"
            fill="var(--color-primary-tint)"
            stroke="var(--color-border)"
            strokeWidth="1.5"
          />
        </g>

        {/* Layer 3 (3-column Kanban hint) */}
        <g transform="translate(180 186) scale(1 0.58) rotate(-45)" filter="url(#tf-iso-shadow)">
          <rect
            x="-76"
            y="-56"
            width="152"
            height="112"
            rx="14"
            fill="var(--color-surface)"
            stroke="var(--color-border)"
            strokeWidth="1.5"
          />
          <rect x="-60" y="-40" width="36" height="80" rx="6" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="-18" y="-40" width="36" height="80" rx="6" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="24" y="-40" width="36" height="80" rx="6" fill="var(--color-primary-tint)" stroke="var(--color-border)" strokeWidth="1" />
        </g>

        {/* Layer 4 */}
        <g transform="translate(180 158) scale(1 0.58) rotate(-45)" filter="url(#tf-iso-shadow)">
          <rect
            x="-76"
            y="-56"
            width="152"
            height="112"
            rx="14"
            fill="var(--color-surface-muted)"
            stroke="var(--color-border)"
            strokeWidth="1.5"
          />
        </g>

        {/* Layer 5 (Top Card) */}
        <g transform="translate(180 130) scale(1 0.58) rotate(-45)" filter="url(#tf-iso-shadow)">
          <rect
            x="-76"
            y="-56"
            width="152"
            height="112"
            rx="14"
            fill="var(--color-surface)"
            stroke="var(--color-border)"
            strokeWidth="1.5"
          />
          <rect x="-56" y="-36" width="44" height="8" rx="4" fill="var(--color-primary)" opacity="0.85" />
          <rect x="34" y="-36" width="22" height="8" rx="4" fill="var(--color-border)" />
          <rect x="-56" y="-10" width="96" height="10" rx="4" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="-56" y="8" width="72" height="10" rx="4" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="-56" y1="30" x2="56" y2="30" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="-56" y="38" width="34" height="6" rx="3" fill="var(--color-border)" />
          <circle cx="48" cy="41" r="7" fill="var(--color-primary-tint)" stroke="var(--color-border)" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
