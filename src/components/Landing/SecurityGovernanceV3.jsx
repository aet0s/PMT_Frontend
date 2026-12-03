// client/src/components/Landing/SecurityGovernanceV3.jsx
// Verified security & isolation controls only (no screenshots, no RBAC/Audit repetition).
// Flow Line passes through the central shield node.

import React from 'react';
import { Database, KeyRound, LockKeyhole, ShieldCheck, Smartphone, UserCheck } from 'lucide-react';
import { SECURITY_PILLARS } from '../../lib/landingDataV3';

const SECURITY_ICONS = {
  isolation: Database,
  totp: Smartphone,
  sessions: UserCheck,
  crypto: LockKeyhole,
  password: KeyRound,
  invites: ShieldCheck,
};

export default function SecurityGovernanceV3() {
  return (
    <section
      id="security"
      data-flow-anchor="security"
      data-flow-side="center"
      className="relative z-10 py-10 lg:py-14"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <div className="w-12 h-12 rounded-2xl bg-landing-wash-indigo border border-landing-indigo/20 text-landing-indigo flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Security &amp; isolation
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[48px] lg:text-[54px] font-extrabold text-text-primary text-balance">
            Built with <span className="font-light landing-gradient-text">verifiable controls.</span>
          </h2>
          <p className="text-[16px] sm:text-[17px] leading-[26px] text-text-secondary mt-3">
            Enforced at the API and database boundary across every isolated organization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SECURITY_PILLARS.map((pillar) => {
            const Icon = SECURITY_ICONS[pillar.id] || ShieldCheck;
            return (
              <div
                key={pillar.title}
                className="rounded-3xl bg-surface border border-border/90 p-6 sm:p-7 landing-shadow-v3"
              >
                <div className="w-9 h-9 rounded-xl bg-primary-tint text-primary flex items-center justify-center mb-4">
                  <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <h3 className="text-[18px] leading-[24px] font-bold text-text-primary">
                  {pillar.title}
                </h3>
                <p className="text-[14px] leading-[22px] text-text-secondary mt-2">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
