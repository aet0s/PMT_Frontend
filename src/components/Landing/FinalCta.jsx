// client/src/components/Landing/FinalCta.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function FinalCta() {
  return (
    <section id="cta" className="bg-surface py-16 lg:py-[120px]">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-[30px] leading-[36px] tracking-[-0.6px] lg:text-[56px] lg:leading-[62px] lg:tracking-[-1.6px] font-bold text-text-primary text-balance">
          Bring <span className="font-light">structure</span> to your team&apos;s work.
        </h2>
        <p className="text-[18px] leading-[28px] font-normal text-text-secondary mt-5 max-w-xl mx-auto">
          Set up your company workspace and establish clear visibility across projects, daily progress, and access control.
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 mt-8">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] rounded-lg bg-primary hover:bg-primary-hover text-white text-[14px] leading-[20px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 min-h-[44px] rounded-lg bg-surface hover:bg-surface-muted text-text-primary border border-border text-[14px] leading-[20px] font-medium shrink-0 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
