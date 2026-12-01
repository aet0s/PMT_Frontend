// client/src/components/Landing/CapabilityStrip.jsx
import React from 'react';
import { ShieldCheck, ClipboardCheck, Smartphone, Building2 } from 'lucide-react';
import { CAPABILITY_STRIP_ITEMS } from '../../lib/landingConfig';

const ICONS = {
  'shield-check': { Icon: ShieldCheck, badge: 'bg-primary text-white' },
  'clipboard-check': { Icon: ClipboardCheck, badge: 'bg-landing-indigo text-white' },
  'smartphone-lock': { Icon: Smartphone, badge: 'bg-landing-cyan text-white' },
  building: { Icon: Building2, badge: 'bg-success text-white' },
};

export default function CapabilityStrip() {
  return (
    <section id="capabilities" className="bg-landing-wash-blue border-y border-primary/15 py-10">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CAPABILITY_STRIP_ITEMS.map((item) => {
            const cfg = ICONS[item.icon] || ICONS['shield-check'];
            const Icon = cfg.Icon;
            return (
              <div key={item.id} className="flex items-center gap-3.5">
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 landing-shadow-soft ${cfg.badge}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[15px] leading-[22px] font-semibold text-text-primary">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
