// client/src/components/Landing/WorkflowStackSection.jsx
// "From plan to delivery": ONE pinned stacking section on desktop (>= md) when motion is allowed.
// 5 cards slide over each other as you scroll; previous card scales down slightly and fades.
// Mobile and reduced-motion render clean stacked cards with posters.

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WORKFLOW_STAGES } from '../../lib/landingDataV3';

gsap.registerPlugin(ScrollTrigger);

export default function WorkflowStackSection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const pinWrapRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const shouldPin = isDesktop && !reducedMotion;

  useEffect(() => {
    const pinWrap = pinWrapRef.current;
    if (!pinWrap || !shouldPin) return undefined;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('[data-stack-card]', pinWrap);
      if (cards.length < 2) return;

      cards.forEach((card, i) => {
        if (i > 0) {
          gsap.set(card, { yPercent: 108, opacity: 1 });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top+=76',
          end: () => `+=${Math.round(cards.length * window.innerHeight * 0.78)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          refreshPriority: 5,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.floor(self.progress * cards.length)
            );
            setActiveIndex((prev) => (prev !== idx ? idx : prev));
          },
        },
      });

      for (let i = 1; i < cards.length; i++) {
        tl.to(
          cards[i - 1],
          { scale: 0.94, opacity: 0.42, duration: 1, ease: 'power2.inOut' },
          i - 1
        ).to(
          cards[i],
          { yPercent: 0, duration: 1, ease: 'power2.out' },
          i - 1
        );
      }
    }, pinWrap);

    return () => ctx.revert();
  }, [shouldPin]);

  return (
    <section
      id="workflow"
      ref={sectionRef}
      data-flow-anchor="workflow"
      data-flow-side="right"
      className="relative z-10 py-10 lg:py-14"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            From plan to delivery
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[58px] font-extrabold text-text-primary text-balance">
            Five stages, one <span className="font-light landing-gradient-text">continuous flow.</span>
          </h2>
        </div>

        {shouldPin ? (
          <div ref={pinWrapRef} className="relative">
            {/* Thin progress rail */}
            <div className="flex items-center gap-2 mb-5">
              {WORKFLOW_STAGES.map((stage, idx) => (
                <div
                  key={stage.id}
                  className="flex-1 h-1 rounded-full bg-border overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      idx <= activeIndex ? 'w-full bg-primary' : 'w-0 bg-primary'
                    }`}
                  />
                </div>
              ))}
              <span className="landing-font-mono text-[12px] text-text-secondary ml-3 shrink-0">
                0{activeIndex + 1} / 0{WORKFLOW_STAGES.length}
              </span>
            </div>

            {/* Stacked card stage */}
            <div className="relative h-[560px] lg:h-[600px]">
              {WORKFLOW_STAGES.map((stage, idx) => (
                <article
                  key={stage.id}
                  data-stack-card=""
                  style={{ zIndex: idx + 1 }}
                  className="absolute inset-0 rounded-[28px] bg-surface border border-border/90 landing-shadow-v3 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center overflow-hidden"
                >
                  <div className="lg:col-span-4 flex flex-col justify-between h-full py-2">
                    <div>
                      <span className="landing-font-mono text-[44px] lg:text-[56px] leading-none font-bold landing-gradient-text">
                        {stage.numeral}
                      </span>
                      <p className="landing-font-mono text-[12px] tracking-[0.12em] uppercase text-primary-text font-semibold mt-5">
                        {stage.eyebrow}
                      </p>
                      <h3 className="text-[24px] lg:text-[32px] leading-[1.15] tracking-[-0.025em] font-bold text-text-primary mt-2">
                        {stage.title}
                      </h3>
                      <p className="text-[15px] lg:text-[16px] leading-[24px] text-text-secondary mt-3">
                        {stage.outcome}
                      </p>
                    </div>

                    <div className="hidden lg:flex items-center gap-2 text-[12px] landing-font-mono text-text-muted pt-4 border-t border-border/70">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      <span>Northwind Delivery Studio — Live Capture</span>
                    </div>
                  </div>

                  <div className="lg:col-span-8">
                    <div className="rounded-2xl border border-border overflow-hidden bg-surface-muted">
                      <img
                        src={stage.screenshot}
                        alt={`${stage.eyebrow}: ${stage.title}`}
                        width={2560}
                        height={1600}
                        loading="eager"
                        decoding="async"
                        className="w-full h-auto block object-contain"
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          /* Mobile & Reduced-Motion fallback: clean vertical cards with posters */
          <div className="space-y-6">
            {WORKFLOW_STAGES.map((stage) => (
              <article
                key={stage.id}
                className="rounded-3xl bg-surface border border-border landing-shadow-v3 p-5 sm:p-7 space-y-5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="landing-font-mono text-[12px] tracking-[0.12em] uppercase text-primary-text font-semibold">
                    {stage.eyebrow}
                  </span>
                  <span className="landing-font-mono text-[28px] font-bold landing-gradient-text">
                    {stage.numeral}
                  </span>
                </div>
                <h3 className="text-[22px] leading-[1.2] font-bold text-text-primary">
                  {stage.title}
                </h3>
                <p className="text-[15px] leading-[23px] text-text-secondary">
                  {stage.outcome}
                </p>
                <div className="rounded-2xl border border-border overflow-hidden bg-surface-muted">
                  <img
                    src={stage.screenshot}
                    alt={`${stage.eyebrow}: ${stage.title}`}
                    width={1440}
                    height={900}
                    loading="eager"
                    decoding="async"
                    className="w-full h-auto block object-cover"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
