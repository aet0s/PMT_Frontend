// client/src/components/Landing/HowItWorks.jsx
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    num: '01',
    title: 'Create your company workspace',
    description:
      'Register your organization with isolated tenant storage and configure your initial workspace.'
  },
  {
    num: '02',
    title: 'Invite your team and assign roles',
    description:
      'Send workspace or board invitations with one of eight system roles or a custom permission profile.'
  },
  {
    num: '03',
    title: 'Plan and track work',
    description:
      'Organize boards, run daily check-ins across five fixed states, and review delivery through reports.'
  }
];

export default function HowItWorks({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !lineRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-heading"
      className="bg-surface py-24 lg:py-32 border-b border-border"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
            Onboarding
          </p>
          <h2
            id="how-heading"
            className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Up and running in three steps
          </h2>
        </div>

        <div className="relative">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-6 right-6 h-px bg-border"
          >
            <div
              ref={lineRef}
              className="h-full bg-primary origin-left"
              style={{ transform: reducedMotion ? 'scaleX(1)' : undefined }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-3">
                <div className="w-10 h-10 rounded-full bg-surface border border-border-strong text-xs font-semibold text-primary flex items-center justify-center relative z-10 shadow-2xs">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-text-primary">{step.title}</h3>
                <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
