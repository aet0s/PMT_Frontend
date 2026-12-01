// client/src/components/Landing/HowItWorks.jsx
import React from 'react';
import { HOW_IT_WORKS_STEPS } from '../../lib/landingConfig';

export default function HowItWorks() {
  return (
    <section className="bg-surface py-16 lg:py-[120px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-14">
          <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
            How it <span className="font-light">works</span>
          </h2>
          <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
            Onboard your organization in three straightforward steps.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          <div
            className="hidden md:block absolute top-5 left-12 right-12 h-px bg-border z-0"
            aria-hidden="true"
          />

          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div key={item.step} className="relative z-10 bg-surface pr-4">
              <span
                className={`w-10 h-10 rounded-full text-[14px] leading-[20px] font-medium flex items-center justify-center tabular-nums mb-5 ${
                  idx === 0
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-text-primary'
                }`}
              >
                {item.step}
              </span>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">
                {item.title}
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-2">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
