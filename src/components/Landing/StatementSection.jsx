// client/src/components/Landing/StatementSection.jsx
// Large editorial statement paragraph whose words illuminate from pale to ink as you scroll.

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS = [
  { text: 'Enterprise', gradient: false },
  { text: 'delivery', gradient: true },
  { text: 'breaks', gradient: false },
  { text: 'when', gradient: false },
  { text: 'tasks,', gradient: false },
  { text: 'daily', gradient: false },
  { text: 'updates,', gradient: false },
  { text: 'and', gradient: false },
  { text: 'access', gradient: true },
  { text: 'controls', gradient: true },
  { text: 'live', gradient: false },
  { text: 'in', gradient: false },
  { text: 'separate', gradient: false },
  { text: 'tools.', gradient: false },
  { text: 'TaskFlow', gradient: false },
  { text: 'unifies', gradient: false },
  { text: 'boards,', gradient: false },
  { text: 'check-ins,', gradient: false },
  { text: 'and', gradient: false },
  { text: 'auditability', gradient: true },
  { text: 'in', gradient: false },
  { text: 'one', gradient: false },
  { text: 'isolated', gradient: false },
  { text: 'workspace.', gradient: false },
];

export default function StatementSection({ reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('[data-stmt-word]');
      gsap.fromTo(
        words,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            end: 'bottom 52%',
            scrub: 0.4,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-flow-anchor="statement"
      data-flow-side="right"
      className="relative z-10 pt-20 pb-8 lg:pt-28 lg:pb-10"
    >
      <div className="max-w-[1100px] mx-auto px-5 sm:px-8 lg:px-10">
        <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-6">
          Built for operational clarity
        </p>
        <p className="text-[28px] leading-[1.24] sm:text-[42px] lg:text-[52px] lg:leading-[1.16] tracking-[-0.03em] font-semibold text-text-primary text-balance">
          {STATEMENT_WORDS.map((w, idx) => (
            <React.Fragment key={idx}>
              <span
                data-stmt-word=""
                className={w.gradient ? 'landing-gradient-text font-bold' : ''}
              >
                {w.text}
              </span>
              {idx < STATEMENT_WORDS.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
