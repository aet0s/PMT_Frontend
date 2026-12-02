// client/src/components/Landing/FinalCta.jsx
// Section 8: Deep Ink (#0B1230) full-bleed final call to action without eyebrow badge.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function FinalCta() {
  return (
    <section id="cta" className="relative bg-landing-ink text-landing-ink-text py-24 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 landing-ink-grid pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 landing-ink-glow pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <div className="rounded-[32px] bg-landing-ink-elevated/80 border border-landing-ink-border/80 px-6 py-14 sm:px-12 sm:py-16 text-center landing-shadow-ink">
          <h2 className="text-[36px] leading-[42px] tracking-[-0.03em] sm:text-[54px] sm:leading-[60px] lg:text-[62px] lg:leading-[68px] font-extrabold text-landing-ink-text text-balance">
            Bring <span className="font-light landing-gradient-text-ink">structure</span> to your team&apos;s work.
          </h2>
          <p className="text-[18px] leading-[28px] font-normal text-landing-ink-muted mt-5 max-w-xl mx-auto">
            Set up your company workspace and establish clear visibility across projects, daily progress, and access control.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 mt-9">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 min-h-[50px] rounded-xl bg-surface hover:bg-landing-wash-blue text-text-primary text-[15px] leading-[22px] font-semibold shrink-0 whitespace-nowrap landing-shadow-float transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright focus-visible:ring-offset-2"
            >
              <span>Get started</span>
              <ArrowRight className="w-4 h-4 text-primary" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 min-h-[50px] rounded-xl bg-landing-ink-card hover:bg-landing-ink border border-landing-ink-border text-landing-ink-text text-[15px] leading-[22px] font-medium shrink-0 whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-cyan-bright focus-visible:ring-offset-2"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
