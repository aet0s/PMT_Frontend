// client/src/components/Landing/NumbersSection.jsx
// Four giant count-up metrics sourced directly from server/src/rbac/registry.js and verified app modules.
// Smoothly counts up on scroll entry and resets when scrolled out of view so it replays cleanly.

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VERIFIED_METRICS } from '../../lib/landingDataV3';

gsap.registerPlugin(ScrollTrigger);

export default function NumbersSection({ reducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const counters = el.querySelectorAll('[data-count-target]');
      counters.forEach((node) => {
        const target = Number(node.getAttribute('data-count-target') || 0);
        const obj = { val: 0 };

        const playCount = () => {
          gsap.killTweensOf(obj);
          obj.val = 0;
          node.textContent = '0';
          gsap.to(obj, {
            val: target,
            duration: 1.35,
            ease: 'power2.out',
            onUpdate: () => {
              node.textContent = String(Math.round(obj.val));
            },
          });
        };

        const resetCount = () => {
          gsap.killTweensOf(obj);
          obj.val = 0;
          node.textContent = '0';
        };

        ScrollTrigger.create({
          trigger: el,
          start: 'top 84%',
          end: 'bottom 15%',
          onEnter: playCount,
          onEnterBack: playCount,
          onLeave: resetCount,
          onLeaveBack: resetCount,
        });
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-flow-anchor="numbers"
      data-flow-side="right"
      className="relative z-10 pt-6 pb-16 lg:pt-8 lg:pb-20"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {VERIFIED_METRICS.map((metric) => (
            <div
              key={metric.id}
              className="pt-5 border-t border-border-strong/70 flex flex-col justify-between"
            >
              <div>
                <div className="text-[64px] leading-[0.95] sm:text-[76px] lg:text-[88px] font-extrabold tracking-[-0.04em] landing-gradient-text tabular-nums">
                  <span data-count-target={metric.value}>{metric.value}</span>
                  {metric.suffix}
                </div>
                <h3 className="text-[18px] leading-[24px] font-bold text-text-primary mt-2.5">
                  {metric.label}
                </h3>
                <p className="text-[14px] leading-[21px] text-text-secondary mt-1.5">
                  {metric.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
