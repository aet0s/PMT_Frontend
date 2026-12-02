// client/src/components/Landing/SecuritySection.jsx
// Section 5: Security and governance — clean trust status card + 4 elevated security pillars.
import React from 'react';
import { Smartphone, MonitorSmartphone, History, Database, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { SECURITY_ITEMS } from '../../lib/landingConfig';

const ICON_CFG = {
  'smartphone-lock': { Icon: Smartphone, badge: 'bg-primary text-white' },
  'monitor-smartphone': { Icon: MonitorSmartphone, badge: 'bg-landing-indigo text-white' },
  history: { Icon: History, badge: 'bg-landing-cyan text-white' },
  database: { Icon: Database, badge: 'bg-success text-white' },
};

const TRUST_SIGNALS = [
  { label: 'Two-factor authentication', value: 'TOTP Active' },
  { label: 'Audit ledger integrity', value: 'HMAC-SHA256' },
  { label: 'Tenant data isolation', value: 'Dedicated DB' },
];

export default function SecuritySection() {
  return (
    <section id="security" className="bg-surface py-20 lg:py-28">
      <div className="max-w-[1180px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Heading + Live Security Posture Card */}
          <div className="lg:col-span-5">
            <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[52px] lg:leading-[58px] font-bold text-text-primary text-balance">
              Security and <span className="font-light landing-gradient-text">governance</span>
            </h2>
            <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-4">
              Built for regulated organizations, engineering teams, and leaders who require strict operational accountability.
            </p>

            {/* Clean Trust Posture Card */}
            <div className="mt-8 p-5 rounded-3xl bg-gradient-to-br from-landing-wash-blue via-surface to-landing-wash-indigo/60 border border-primary/20 landing-shadow-soft space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border/70">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-bold text-text-primary">Workspace Posture</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-success-tint text-success-text">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                  Protected
                </span>
              </div>

              <div className="space-y-2.5">
                {TRUST_SIGNALS.map((sig) => (
                  <div key={sig.label} className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-surface border border-border/80">
                    <span className="text-[13px] font-medium text-text-secondary">{sig.label}</span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-text-primary">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                      {sig.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 4 Elevated Security Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {SECURITY_ITEMS.map((item) => {
              const cfg = ICON_CFG[item.icon] || ICON_CFG['smartphone-lock'];
              const Icon = cfg.Icon;
              return (
                <div
                  key={item.id}
                  className="rounded-3xl bg-surface border border-border/80 hover:border-primary/40 p-6 landing-shadow-soft hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
                >
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${cfg.badge}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-text-secondary mt-2">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
