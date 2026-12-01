// client/src/components/Landing/SecuritySection.jsx
import React from 'react';
import { Smartphone, MonitorSmartphone, History, Database } from 'lucide-react';
import { SECURITY_ITEMS } from '../../lib/landingConfig';

const ICON_CFG = {
  'smartphone-lock': { Icon: Smartphone, badge: 'bg-primary text-white', wash: 'bg-landing-wash-blue border-primary/15' },
  'monitor-smartphone': { Icon: MonitorSmartphone, badge: 'bg-landing-indigo text-white', wash: 'bg-landing-wash-indigo border-landing-indigo/15' },
  history: { Icon: History, badge: 'bg-landing-cyan text-white', wash: 'bg-landing-wash-cyan border-landing-cyan/20' },
  database: { Icon: Database, badge: 'bg-success text-white', wash: 'bg-landing-wash-mint border-success/20' },
};

export default function SecuritySection() {
  return (
    <section id="security" className="bg-surface py-20 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Statement + Shield/Lock SVG Illustration */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint border border-primary/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-primary-text">
                Governance & Isolation
              </span>
            </div>
            <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[54px] lg:leading-[60px] font-bold text-text-primary text-balance">
              Security and <span className="font-light landing-gradient-text">governance</span>
            </h2>
            <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-4">
              Built for regulated organizations, engineering contractors, and teams that require strict operational accountability.
            </p>

            {/* Subtle Shield & Lock SVG Illustration */}
            <div className="mt-8 p-6 rounded-3xl bg-landing-wash-blue border border-primary/15 landing-shadow-soft">
              <svg viewBox="0 0 320 150" className="w-full h-32" aria-hidden="true">
                <defs>
                  <linearGradient id="tf-sec-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" />
                    <stop offset="100%" stopColor="var(--color-landing-indigo)" />
                  </linearGradient>
                </defs>
                <rect x="16" y="22" width="288" height="106" rx="16" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.5" />
                <path
                  d="M72 42 L100 54 V78 C100 96 88 109 72 116 C56 109 44 96 44 78 V54 Z"
                  fill="var(--color-primary-tint)"
                  stroke="url(#tf-sec-grad)"
                  strokeWidth="2.5"
                />
                <rect x="64" y="72" width="16" height="14" rx="3" fill="url(#tf-sec-grad)" />
                <path d="M67 72 V67 A5 5 0 0 1 77 67 V72" fill="none" stroke="url(#tf-sec-grad)" strokeWidth="2.5" />
                <rect x="124" y="48" width="144" height="10" rx="5" fill="var(--color-landing-wash-blue)" />
                <rect x="124" y="68" width="112" height="10" rx="5" fill="var(--color-landing-wash-indigo)" />
                <rect x="124" y="92" width="74" height="16" rx="8" fill="var(--color-success-tint)" />
                <circle cx="136" cy="100" r="3.5" fill="var(--color-success)" />
              </svg>
            </div>
          </div>

          {/* Right Column: 4 Feature Cards with Coloured Icon Squares */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {SECURITY_ITEMS.map((item) => {
              const cfg = ICON_CFG[item.icon] || ICON_CFG['smartphone-lock'];
              const Icon = cfg.Icon;
              return (
                <div
                  key={item.id}
                  className={`border rounded-3xl p-6 landing-shadow-soft transition-transform duration-200 hover:-translate-y-0.5 ${cfg.wash}`}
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
