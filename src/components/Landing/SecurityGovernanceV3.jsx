// client/src/components/Landing/SecurityGovernanceV3.jsx
// Verified security & governance pillars only; Flow Line passes through the central shield node.

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { SECURITY_PILLARS } from '../../lib/landingDataV3';

export default function SecurityGovernanceV3() {
  return (
    <section
      id="security"
      data-flow-anchor="security"
      data-flow-side="center"
      className="relative z-10 py-20 lg:py-28"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <div className="w-12 h-12 rounded-2xl bg-landing-wash-indigo border border-landing-indigo/20 text-landing-indigo flex items-center justify-center mx-auto mb-5">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Security &amp; governance
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[56px] font-extrabold text-text-primary text-balance">
            Built with <span className="font-light landing-gradient-text">verifiable controls.</span>
          </h2>
          <p className="text-[16px] sm:text-[17px] leading-[26px] text-text-secondary mt-3">
            Every security boundary is enforced at the API and database layer across isolated company tenants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SECURITY_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-3xl bg-surface border border-border/90 p-6 sm:p-7 landing-shadow-v3"
            >
              <h3 className="text-[18px] leading-[24px] font-bold text-text-primary">
                {pillar.title}
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-2.5">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
