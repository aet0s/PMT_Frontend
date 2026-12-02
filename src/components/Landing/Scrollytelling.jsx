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
        pinType: 'fixed',
        pinSpacing: true,
        scrub: true,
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
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px] font-bold text-landing-ink-text text-balance">
            From plan to <span className="font-light landing-gradient-text-ink">delivery</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-landing-ink-muted mt-3">
            Every project moves through a structured sequence with clear ownership at each stage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: 5 Compact Steps with Evenly Spaced Dots */}
          <div className="lg:col-span-4 space-y-3.5">
            {STORY_STEPS.map((step, index) => {
              const isActive = index === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className="w-full text-left flex items-center gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-landing-blue-bright rounded-2xl cursor-pointer"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
                      isActive
                        ? 'bg-landing-cyan-bright ring-4 ring-landing-blue-bright/30'
                        : 'bg-landing-ink-border group-hover:bg-landing-blue-bright'
                    }`}
                    aria-hidden="true"
                  />
                  <div
                    className={`flex-1 px-4 py-3.5 rounded-2xl border transition-all duration-150 ${
                      isActive
                        ? 'bg-landing-ink-card border-landing-blue-bright/70 landing-shadow-ink'
                        : 'bg-landing-ink-elevated/60 border-landing-ink-border/60 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <h3 className="text-[17px] leading-[24px] tracking-[-0.2px] font-semibold text-landing-ink-text">
                      {step.title}
                    </h3>
                    <p className="text-[14px] leading-[20px] font-normal text-landing-ink-muted mt-1">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Large Product Preview Panel */}
          <div className="lg:col-span-8">
            <div className="mb-3">
              <span className="text-[13px] leading-[18px] font-medium text-landing-ink-muted">
                {currentStep.caption}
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
