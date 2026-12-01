// client/src/components/Landing/HowItWorks.jsx
import React, { useRef } from 'react';
import { HOW_IT_WORKS_STEPS } from '../../lib/landingConfig';
import { useInViewOnce } from '../../hooks/useInViewOnce';

function StepIllustration({ index }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
        <rect x="2" y="8" width="176" height="48" rx="10" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.2" />
        <rect x="14" y="20" width="52" height="10" rx="5" fill="var(--color-primary-tint)" />
        <rect x="14" y="36" width="96" height="8" rx="4" fill="var(--color-surface-muted)" />
        <circle cx="152" cy="32" r="10" fill="var(--color-primary)" opacity="0.9" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
        <rect x="2" y="8" width="176" height="48" rx="10" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.2" />
        <circle cx="28" cy="32" r="11" fill="var(--color-primary)" />
        <circle cx="48" cy="32" r="11" fill="var(--color-landing-indigo)" />
        <circle cx="68" cy="32" r="11" fill="var(--color-landing-cyan)" />
        <rect x="92" y="24" width="72" height="16" rx="8" fill="var(--color-primary-tint)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
      <rect x="2" y="8" width="176" height="48" rx="10" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.2" />
      <rect x="16" y="36" width="24" height="12" rx="3" fill="var(--color-primary-tint)" />
      <rect x="48" y="28" width="24" height="20" rx="3" fill="var(--color-primary)" opacity="0.6" />
      <rect x="80" y="20" width="24" height="28" rx="3" fill="var(--color-primary)" />
      <rect x="112" y="26" width="52" height="12" rx="6" fill="var(--color-success-tint)" />
    </svg>
  );
}

export default function HowItWorks({ reducedMotion }) {
  const sectionRef = useRef(null);
  const inView = useInViewOnce(sectionRef, { threshold: 0.25 });

  return (
    <section ref={sectionRef} className="bg-landing-wash-blue border-y border-primary/15 py-20 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-primary/20 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-primary-text">
              Onboarding
            </span>
          </div>
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px] font-bold text-text-primary text-balance">
            How it <span className="font-light landing-gradient-text">works</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
            Onboard your organization in three straightforward steps.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Connecting line that draws on scroll */}
          <div
            className={`hidden md:block absolute top-11 left-16 right-16 h-0.5 bg-primary/30 origin-left transition-transform duration-700 z-0 ${
              inView || reducedMotion ? 'scale-x-100' : 'scale-x-0'
            }`}
            aria-hidden="true"
          />

          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="relative z-10 bg-surface border border-primary/20 rounded-3xl p-6 sm:p-7 landing-shadow-soft"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="w-11 h-11 rounded-2xl bg-primary text-white text-[16px] font-bold flex items-center justify-center tabular-nums landing-shadow-primary">
                  0{item.step}
                </span>
                <span className="text-[32px] leading-none font-extrabold tracking-tight landing-gradient-text opacity-40 tabular-nums">
                  0{item.step}
                </span>
              </div>
              <h3 className="text-[20px] leading-[28px] font-bold text-text-primary">
                {item.title}
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-2">
                {item.description}
              </p>
              <StepIllustration index={idx} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
