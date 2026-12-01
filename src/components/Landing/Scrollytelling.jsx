// client/src/components/Landing/Scrollytelling.jsx
// Deep Ink (#0B1230) pinned 5-step scrollytelling section on >= md when motion is allowed.
// Single pinned instance, zero overlaps, clean unpin; stacked cards on mobile or reduced motion.
import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_STEPS, mapProgressToStep } from '../../lib/landingConfig';
import ScrollyStepPreview from './steps/ScrollyStepPreviews';

gsap.registerPlugin(ScrollTrigger);

export default function Scrollytelling({ reducedMotion }) {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const shouldPin = isDesktop && !reducedMotion;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !shouldPin) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top+=72',
        end: '+=1500',
        pin: true,
        pinType: 'transform',
        pinSpacing: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          const next = mapProgressToStep(self.progress, STORY_STEPS.length);
          setActiveStep((prev) => (prev !== next ? next : prev));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [shouldPin]);

  const currentStep = STORY_STEPS[activeStep] || STORY_STEPS[0];

  return (
    <section
      id="scrollytelling"
      ref={sectionRef}
      className="relative bg-landing-ink text-landing-ink-text py-16 lg:py-14 overflow-hidden"
    >
      {/* Ink atmospheric glow + subtle grid */}
      <div className="absolute inset-0 landing-ink-grid pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 landing-ink-glow pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-landing-ink-card border border-landing-ink-border mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-landing-cyan-bright" aria-hidden="true" />
            <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-landing-ink-muted">
              5-Stage Delivery Workflow
            </span>
          </div>
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px] font-bold text-landing-ink-text text-balance">
            From plan to <span className="font-light landing-gradient-text-ink">delivery</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-landing-ink-muted mt-3">
            Every project moves through a structured sequence with clear ownership at each stage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: 5 Compact Steps with Glowing Progress Rail */}
          <div className="lg:col-span-5 relative pl-6 border-l border-landing-ink-border space-y-3">
            {STORY_STEPS.map((step, index) => {
              const isActive = index === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className="w-full text-left relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-blue-bright rounded-2xl cursor-pointer"
                >
                  <span
                    className={`absolute -left-[25px] top-4 w-2.5 h-2.5 rounded-full transition-colors ${
                      isActive
                        ? 'bg-landing-cyan-bright ring-4 ring-landing-blue-bright/30'
                        : 'bg-landing-ink-border group-hover:bg-landing-blue-bright'
                    }`}
                    aria-hidden="true"
                  />
                  <div
                    className={`px-4 py-3 rounded-2xl border transition-all duration-150 ${
                      isActive
                        ? 'bg-landing-ink-card border-landing-blue-bright/70 landing-shadow-ink'
                        : 'bg-landing-ink-elevated/60 border-landing-ink-border/60 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[13px] leading-[18px] font-bold tabular-nums ${
                          isActive ? 'text-landing-cyan-bright' : 'text-landing-ink-muted'
                        }`}
                      >
                        0{step.number}
                      </span>
                      <h3 className="text-[17px] leading-[24px] tracking-[-0.2px] font-semibold text-landing-ink-text">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[20px] font-normal text-landing-ink-muted mt-1">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Large Product Preview Panel */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[13px] leading-[18px] font-medium text-landing-ink-muted">
                {currentStep.caption}
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-landing-ink-muted px-3 py-1 rounded-full bg-landing-ink-card border border-landing-ink-border">
                {shouldPin ? 'Scroll-linked workflow' : 'Interactive workflow'}
              </span>
            </div>

            <div className="min-h-[460px]">
              <ScrollyStepPreview stepIndex={activeStep} reducedMotion={reducedMotion} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
