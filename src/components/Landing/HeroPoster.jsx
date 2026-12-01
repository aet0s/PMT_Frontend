// client/src/components/Landing/HeroPoster.jsx
// Crisp static SVG isometric stack matching the vibrant blue/indigo/cyan hero composition.
import React from 'react';

export default function HeroPoster({ hiddenForWebGL = false }) {
  return (
    <div
      className={`relative w-full h-full min-h-[380px] sm:min-h-[460px] flex items-center justify-center transition-opacity duration-300 ${
        hiddenForWebGL ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Drifting accent dots */}
      <span className="absolute top-10 left-10 w-2 h-2 rounded-full bg-primary opacity-45" aria-hidden="true" />
      <span className="absolute top-24 right-10 w-2.5 h-2.5 rounded-full bg-landing-indigo opacity-35" aria-hidden="true" />
      <span className="absolute bottom-16 left-8 w-2 h-2 rounded-full bg-landing-cyan-bright opacity-45" aria-hidden="true" />
      <span className="absolute bottom-24 right-14 w-2 h-2 rounded-full bg-primary opacity-35" aria-hidden="true" />

      <svg
        viewBox="0 0 420 420"
        className="w-80 h-80 sm:w-[400px] sm:h-[400px] select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tf-grad-panel-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-surface)" />
            <stop offset="100%" stopColor="var(--color-landing-wash-blue)" />
          </linearGradient>
          <linearGradient id="tf-grad-panel-mid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-primary-tint)" />
            <stop offset="100%" stopColor="var(--color-landing-wash-indigo)" />
          </linearGradient>
          <linearGradient id="tf-grad-accent" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-landing-indigo)" />
          </linearGradient>
          <filter id="tf-iso-glow" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="rgb(37, 99, 235)" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Layer 1 */}
        <g transform="translate(210 292) scale(1 0.56) rotate(-42)" filter="url(#tf-iso-glow)">
          <rect x="-92" y="-66" width="184" height="132" rx="18" fill="var(--color-landing-wash-indigo)" stroke="var(--color-landing-indigo)" strokeOpacity="0.3" strokeWidth="1.5" />
        </g>
        {/* Layer 2 */}
        <g transform="translate(210 254) scale(1 0.56) rotate(-42)" filter="url(#tf-iso-glow)">
          <rect x="-92" y="-66" width="184" height="132" rx="18" fill="url(#tf-grad-panel-mid)" stroke="var(--color-primary)" strokeOpacity="0.35" strokeWidth="1.5" />
        </g>
        {/* Layer 3 */}
        <g transform="translate(210 216) scale(1 0.56) rotate(-42)" filter="url(#tf-iso-glow)">
          <rect x="-92" y="-66" width="184" height="132" rx="18" fill="var(--color-surface)" stroke="var(--color-primary)" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="-72" y="-48" width="42" height="96" rx="8" fill="var(--color-landing-wash-blue)" stroke="var(--color-primary)" strokeOpacity="0.2" strokeWidth="1" />
          <rect x="-21" y="-48" width="42" height="96" rx="8" fill="var(--color-landing-wash-indigo)" stroke="var(--color-landing-indigo)" strokeOpacity="0.2" strokeWidth="1" />
          <rect x="30" y="-48" width="42" height="96" rx="8" fill="var(--color-landing-wash-cyan)" stroke="var(--color-landing-cyan-bright)" strokeOpacity="0.3" strokeWidth="1" />
        </g>
        {/* Layer 4 */}
        <g transform="translate(210 178) scale(1 0.56) rotate(-42)" filter="url(#tf-iso-glow)">
          <rect x="-92" y="-66" width="184" height="132" rx="18" fill="var(--color-landing-wash-cyan)" stroke="var(--color-landing-cyan-bright)" strokeOpacity="0.4" strokeWidth="1.5" />
        </g>
        {/* Layer 5 (Top) */}
        <g transform="translate(210 140) scale(1 0.56) rotate(-42)" filter="url(#tf-iso-glow)">
          <rect x="-92" y="-66" width="184" height="132" rx="18" fill="url(#tf-grad-panel-top)" stroke="var(--color-primary)" strokeOpacity="0.65" strokeWidth="2" />
          <rect x="-68" y="-44" width="56" height="10" rx="5" fill="url(#tf-grad-accent)" />
          <rect x="42" y="-44" width="26" height="10" rx="5" fill="var(--color-primary-tint)" />
          <rect x="-68" y="-12" width="118" height="12" rx="5" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="-68" y="10" width="88" height="12" rx="5" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="-68" y1="36" x2="68" y2="36" stroke="var(--color-primary)" strokeOpacity="0.2" strokeWidth="1" />
          <rect x="-68" y="45" width="44" height="8" rx="4" fill="var(--color-landing-cyan-bright)" opacity="0.7" />
          <circle cx="58" cy="49" r="9" fill="var(--color-primary)" />
        </g>
      </svg>
    </div>
  );
}
