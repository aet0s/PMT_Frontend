// client/src/components/Landing/Scrollytelling.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCROLLY_STEPS, getScrollStepIndex } from '../../lib/landingConfig';
import {
  PlanBoardPreview,
  CollaboratePreview,
  DailyTrackerPreview,
  GovernancePreview,
  ReportsPreview
} from './previews/ScrollyPreviews';

gsap.registerPlugin(ScrollTrigger);

const STEP_PREVIEWS = [
  PlanBoardPreview,
  CollaboratePreview,
  DailyTrackerPreview,
  GovernancePreview,
  ReportsPreview
];

export default function Scrollytelling({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const shouldPin = isDesktop && !reducedMotion;

  useEffect(() => {
    if (!shouldPin || !pinRef.current) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top top',
        end: '+=2200',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          const idx = getScrollStepIndex(self.progress, SCROLLY_STEPS.length);
          setActiveStep((prev) => (prev !== idx ? idx : prev));
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldPin]);

  const currentStep = SCROLLY_STEPS[activeStep] || SCROLLY_STEPS[0];
  const ActivePreview = STEP_PREVIEWS[activeStep] || PlanBoardPreview;

  return (
    <section
      id="product"
      ref={sectionRef}
      aria-labelledby="scrolly-heading"
      className="bg-surface border-b border-border"
    >
      {shouldPin ? (
        <div
          ref={pinRef}
          className="min-h-screen flex items-center py-20"
        >
          <div className="max-w-[1240px] w-full mx-auto px-5 sm:px-8 lg:px-10">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                Workflow
              </p>
              <h2
                id="scrolly-heading"
                className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
              >
                From plan to delivery
              </h2>
            </div>

            <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Progress Rail + Active Step Copy */}
              <div className="col-span-5 flex gap-6">
                {/* 5-dot progress indicator */}
                <div className="flex flex-col items-center gap-3 pt-1" aria-label="Workflow steps">
                  {SCROLLY_STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        aria-label={`Step ${idx + 1}: ${step.title}`}
                        aria-current={isActive ? 'step' : undefined}
                        className={`w-2 rounded-full transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus ${
                          isActive ? 'h-8 bg-primary' : 'h-2.5 bg-border-strong hover:bg-text-muted'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="space-y-4 min-h-[220px]">
                  <div className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
                    {currentStep.eyebrow}
                  </div>
                  <h3 className="text-2xl font-semibold text-text-primary tracking-tight">
                    {currentStep.title}
                  </h3>
                  <p className="text-base text-text-secondary leading-relaxed">
                    {currentStep.description}
                  </p>
                  {currentStep.ctaLabel && (
                    <div className="pt-2">
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary-text hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus rounded"
                      >
                        <span>{currentStep.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Single Product Preview Panel */}
              <div className="col-span-7">
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-sm">
                  <ActivePreview />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Unpinned stacked layout for mobile (<768px) or reduced motion */
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-24">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
              Workflow
            </p>
            <h2
              id="scrolly-heading"
              className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
            >
              From plan to delivery
            </h2>
          </div>

          <div className="space-y-10">
            {SCROLLY_STEPS.map((step, idx) => {
              const Preview = STEP_PREVIEWS[idx];
              return (
                <article
                  key={step.id}
                  className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-2xs space-y-5"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
                      {step.eyebrow}
                    </div>
                    <h3 className="text-xl font-semibold text-text-primary">{step.title}</h3>
                    <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                      {step.description}
                    </p>
                    {step.ctaLabel && (
                      <div className="pt-1">
                        <Link
                          to="/register"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text hover:underline"
                        >
                          <span>{step.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
                    <Preview />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
