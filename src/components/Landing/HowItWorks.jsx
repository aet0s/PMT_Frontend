// client/src/components/Landing/HowItWorks.jsx
// Section 6: Clean 3-step onboarding flow without eyebrow pill or duplicate step numbers.
import React, { useRef } from 'react';
import { Building2, UserPlus, Rocket } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../../lib/landingConfig';
import { useInViewOnce } from '../../hooks/useInViewOnce';

const STEP_ICONS = [Building2, UserPlus, Rocket];

function StepIllustration({ index }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
        <rect x="2" y="8" width="176" height="48" rx="12" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1.2" />
        <rect x="14" y="20" width="52" height="10" rx="5" fill="var(--color-primary-tint)" />
        <rect x="14" y="36" width="96" height="8" rx="4" fill="var(--color-border)" />
        <circle cx="152" cy="32" r="10" fill="var(--color-primary)" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
        <rect x="2" y="8" width="176" height="48" rx="12" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1.2" />
        <circle cx="28" cy="32" r="11" fill="var(--color-primary)" />
        <circle cx="48" cy="32" r="11" fill="var(--color-landing-indigo)" />
        <circle cx="68" cy="32" r="11" fill="var(--color-landing-cyan)" />
        <rect x="92" y="24" width="72" height="16" rx="8" fill="var(--color-primary-tint)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 64" className="w-full h-14 mt-5" aria-hidden="true">
      <rect x="2" y="8" width="176" height="48" rx="12" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1.2" />
      <rect x="16" y="36" width="24" height="12" rx="4" fill="var(--color-primary-tint)" />
      <rect x="48" y="28" width="24" height="20" rx="4" fill="var(--color-primary)" opacity="0.65" />
      <rect x="80" y="20" width="24" height="28" rx="4" fill="var(--color-primary)" />
      <rect x="112" y="26" width="52" height="12" rx="6" fill="var(--color-success-tint)" />
    </svg>
  );
}

export default function HowItWorks({ reducedMotion }) {
  const sectionRef = useRef(null);
  const inView = useInViewOnce(sectionRef, { threshold: 0.2 });

  return (
    <section ref={sectionRef} className="bg-landing-wash-blue/70 border-y border-primary/15 py-20 lg:py-28">
      <div className="max-w-[1180px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[54px] lg:leading-[60px] font-bold text-text-primary text-balance">
            How it <span className="font-light landing-gradient-text">works</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
            Onboard your organization in three straightforward steps.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Connecting progress line */}
          <div
            className={`hidden md:block absolute top-11 left-16 right-16 h-0.5 bg-gradient-to-r from-primary via-landing-indigo to-landing-cyan-bright origin-left transition-transform duration-700 z-0 ${
              inView || reducedMotion ? 'scale-x-100' : 'scale-x-0'
            }`}
            aria-hidden="true"
          />

          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[idx] || Building2;
            return (
              <div
                key={item.step}
                style={reducedMotion ? undefined : { transitionDelay: `${idx * 90}ms` }}
                className={`relative z-10 bg-surface border border-primary/20 hover:border-primary/45 rounded-3xl p-6 sm:p-7 landing-shadow-soft hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${
                  inView || reducedMotion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center landing-shadow-primary">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-bold px-3 py-1 rounded-full bg-primary-tint text-primary-text tabular-nums">
                    Step {item.step}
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
