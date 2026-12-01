// client/src/components/Landing/SecuritySection.jsx
import React from 'react';
import { Smartphone, MonitorSmartphone, History, Database } from 'lucide-react';
import { SECURITY_ITEMS } from '../../lib/landingConfig';

const ICONS = {
  'smartphone-lock': Smartphone,
  'monitor-smartphone': MonitorSmartphone,
  history: History,
  database: Database,
};

export default function SecuritySection() {
  return (
    <section id="security" className="bg-surface-muted border-y border-border py-16 lg:py-[120px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
            Security and <span className="font-light">governance</span>
          </h2>
          <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
            Built for regulated organizations, engineering contractors, and teams that require strict operational accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SECURITY_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || Smartphone;
            return (
              <div
                key={item.id}
                className="bg-surface border border-border rounded-2xl p-6 flex items-start gap-4"
              >
                <span className="w-10 h-10 rounded-xl bg-primary-tint text-primary-text flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-text-secondary mt-1.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
