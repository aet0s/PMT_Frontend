// client/src/components/Landing/FinalCta.jsx
// Deep Ink (#0B1230) full-bleed final call to action with subtle grid & glow orbs.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function FinalCta() {
  return (
    <section id="cta" className="relative bg-landing-ink text-landing-ink-text py-20 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 landing-ink-grid pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 landing-ink-glow pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-landing-ink-card border border-landing-ink-border mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-landing-cyan-bright" aria-hidden="true" />
          <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-landing-ink-muted">
            Ready to Start
          </span>
        </div>

        <h2 className="text-[36px] leading-[42px] tracking-[-0.03em] sm:text-[56px] sm:leading-[62px] lg:text-[64px] lg:leading-[70px] font-extrabold text-landing-ink-text text-balance">
          Bring <span className="font-light landing-gradient-text-ink">structure</span> to your team&apos;s work.
        </h2>
        <p className="text-[18px] leading-[28px] font-normal text-landing-ink-muted mt-5 max-w-xl mx-auto">
          Set up your company workspace and establish clear visibility across projects, daily progress, and access control.
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 mt-9">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-xl bg-surface hover:bg-landing-wash-blue text-text-primary text-[15px] leading-[22px] font-semibold shrink-0 whitespace-nowrap landing-shadow-float transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright focus-visible:ring-offset-2"
          >
            <span>Get started</span>
            <ArrowRight className="w-4 h-4 text-primary" aria-hidden="true" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-landing-ink-card hover:bg-landing-ink-elevated text-landing-ink-text border border-landing-ink-border text-[15px] leading-[22px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright focus-visible:ring-offset-2"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
