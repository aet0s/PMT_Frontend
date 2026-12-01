// client/src/components/Landing/FinalCta.jsx
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSplitText } from '../../hooks/useSplitText';

export default function FinalCta({ reducedMotion = false }) {
  const headingRef = useRef(null);
  const headingText = 'Bring structured visibility to every project.';

  useSplitText(headingRef, {
    text: headingText,
    reducedMotion,
    stagger: 0.015,
    duration: 0.7,
    delay: 0,
    triggerOnScroll: true
  });

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-surface py-24 lg:py-32 border-b border-border"
    >
      <div className="max-w-[900px] mx-auto px-5 sm:px-8 lg:px-10 text-center space-y-6">
        <h2
          id="final-cta-heading"
          ref={headingRef}
          className="font-semibold text-text-primary tracking-[-0.03em] leading-[1.1]"
          style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
        >
          {headingText}
        </h2>
        <p className="text-base sm:text-lg text-text-secondary max-w-xl mx-auto leading-relaxed">
          Start with a dedicated company workspace, invite your team, and manage execution with
          role-based accountability.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/register"
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2"
          >
            <span>Get started</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/login"
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-3 bg-surface hover:bg-surface-muted text-text-primary border border-border font-semibold text-sm rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
