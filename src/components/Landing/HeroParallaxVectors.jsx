// client/src/components/Landing/HeroParallaxVectors.jsx
// Multi-depth inline SVG vector layers flanking the Hero (kanban outlines, check nodes, grid fragments).
// Pure CSS variables / currentColor; parallax scrubbed via GSAP ScrollTrigger when motion is enabled.

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function HeroParallaxVectors({ reducedMotion }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const layers = el.querySelectorAll('[data-parallax-depth]');
      layers.forEach((layer) => {
        const depth = Number(layer.getAttribute('data-parallax-depth') || 1);
        gsap.to(layer, {
          y: () => -60 * depth,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Depth 1: Soft top-left Kanban card outline */}
      <svg
        data-parallax-depth="0.6"
        className="hidden md:block absolute -left-8 top-24 w-44 h-44 text-primary/20"
        viewBox="0 0 180 180"
        fill="none"
      >
        <rect x="14" y="20" width="144" height="96" rx="18" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
        <rect x="30" y="42" width="64" height="10" rx="5" fill="currentColor" fillOpacity="0.35" />
        <rect x="30" y="62" width="108" height="8" rx="4" fill="currentColor" fillOpacity="0.2" />
        <circle cx="42" cy="92" r="10" stroke="currentColor" strokeWidth="1.5" />
        <path d="M38 92l3 3 5-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Depth 2: Top-right floating workflow node cluster */}
      <svg
        data-parallax-depth="1.15"
        className="hidden md:block absolute right-6 top-20 w-52 h-52 text-landing-indigo/25"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="140" cy="52" r="24" stroke="currentColor" strokeWidth="1.5" />
        <path d="M131 52l6 6 12-13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M116 52C82 52 72 96 42 96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        <rect x="18" y="82" width="38" height="28" rx="8" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      {/* Depth 3: Lower-right subtle grid fragment */}
      <svg
        data-parallax-depth="1.5"
        className="hidden lg:block absolute right-14 bottom-24 w-48 h-48 text-landing-cyan/20"
        viewBox="0 0 160 160"
        fill="none"
      >
        <path d="M20 40H140M20 80H140M20 120H140M40 20V140M80 20V140M120 20V140" stroke="currentColor" strokeWidth="1" />
        <circle cx="80" cy="80" r="6" fill="currentColor" />
      </svg>
    </div>
  );
}
