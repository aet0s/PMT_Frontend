// client/src/components/Landing/UseCasesSection.jsx
// 4 sticky stacking panels for IT delivery teams, engineering/EPC firms, government/PSU project offices, and PMOs.

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { USE_CASES } from '../../lib/landingDataV3';

export default function UseCasesSection({ reducedMotion }) {
  return (
    <section
      id="use-cases"
      data-flow-anchor="use-cases"
      data-flow-side="right"
      className="relative z-10 py-20 lg:py-28"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-14">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Built for structured teams
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[56px] font-extrabold text-text-primary text-balance">
            Designed for teams where <span className="font-light landing-gradient-text">accountability matters.</span>
          </h2>
        </div>

        <div className="space-y-8 lg:space-y-10">
          {USE_CASES.map((uc, idx) => (
            <article
              key={uc.id}
              style={!reducedMotion ? { top: `${88 + idx * 14}px` } : undefined}
              className={`${!reducedMotion ? 'lg:sticky' : ''} rounded-[28px] bg-surface border border-border/90 landing-shadow-v3 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
            >
              <div className="lg:col-span-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="landing-font-mono text-[11px] uppercase tracking-[0.12em] text-primary-text bg-primary-tint px-3 py-1 rounded-full font-semibold">
                    {uc.eyebrow}
                  </span>
                  <span className="landing-font-mono text-[12px] text-text-muted">
                    0{idx + 1}
                  </span>
                </div>

                <h3 className="text-[24px] sm:text-[30px] leading-[1.15] tracking-[-0.025em] font-bold text-text-primary">
                  {uc.title}
                </h3>

                <ul className="space-y-3 pt-1">
                  {uc.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5 text-[15px] leading-[22px] text-text-secondary">
                      <CheckCircle2 className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-border overflow-hidden bg-surface-muted">
                  <img
                    src={uc.screenshot}
                    alt={`${uc.eyebrow} — ${uc.badge}`}
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block object-cover"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
