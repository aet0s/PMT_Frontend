// client/src/components/Landing/Scrollytelling.jsx
// Pinned 5-step scrollytelling section on >= md when motion is allowed.
// Unpins and renders cleanly as stacked/interactive cards below md or when reducedMotion is active.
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
        start: 'top top+=64',
        end: '+=1600',
        pin: true,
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
      className="bg-surface py-16 lg:py-[120px]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-10 lg:mb-14">
          <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
            From plan to <span className="font-light">delivery</span>
          </h2>
          <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
            Every project moves through a structured sequence with clear ownership at each stage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: 5 Steps with Thin Progress Line */}
          <div className="lg:col-span-5 relative pl-6 border-l border-border space-y-4 sm:space-y-6">
            {STORY_STEPS.map((step, index) => {
              const isActive = index === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className="w-full text-left relative group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl cursor-pointer"
                >
                  <span
                    className={`absolute -left-[25px] w-2.5 h-2.5 rounded-full transition-colors ${
                      isActive
                        ? 'top-3 bg-primary ring-4 ring-primary-tint'
                        : 'top-5 bg-border-strong group-hover:bg-primary'
                    }`}
                    aria-hidden="true"
                  />
                  <div
                    className={`p-4 rounded-xl border transition-colors ${
                      isActive
                        ? 'bg-primary-tint border-primary'
                        : 'bg-surface border-border hover:bg-surface-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[12px] leading-[16px] font-medium tabular-nums ${
                          isActive ? 'text-primary-text' : 'text-text-muted'
                        }`}
                      >
                        {step.number}
                      </span>
                      <h3 className="text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-text-primary">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-[14px] leading-[22px] font-normal text-text-secondary mt-1">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Product Preview Panel */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted">
                {currentStep.caption}
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-text-muted px-2.5 py-0.5 rounded-full bg-surface-muted border border-border">
                {shouldPin ? 'Scroll-linked workflow' : 'Interactive workflow'}
              </span>
            </div>

            <ScrollyStepPreview stepIndex={activeStep} reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>
    </section>
  );
}
