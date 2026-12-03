// client/src/components/Landing/HowItWorksV3.jsx
// Three structured onboarding steps connected by Flow Line nodes.

import React from 'react';
import { HOW_IT_WORKS_STEPS } from '../../lib/landingDataV3';

export default function HowItWorksV3() {
  return (
    <section
      id="how-it-works"
      data-flow-anchor="how-it-works"
      data-flow-side="right"
      className="relative z-10 py-10 lg:py-14"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            How it works
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[54px] font-extrabold text-text-primary text-balance">
            From signup to <span className="font-light landing-gradient-text">structured delivery.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl bg-surface border border-border/90 p-7 landing-shadow-v3 flex flex-col justify-between"
            >
              <div>
                <span className="landing-font-mono text-[42px] leading-none font-bold landing-gradient-text">
                  {item.step}
                </span>
                <h3 className="text-[20px] leading-[26px] font-bold text-text-primary mt-5">
                  {item.title}
                </h3>
                <p className="text-[15px] leading-[23px] text-text-secondary mt-2.5">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
