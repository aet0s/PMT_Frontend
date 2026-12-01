// client/src/components/Landing/CapabilityStrip.jsx
import React from 'react';
import { ShieldCheck, ClipboardCheck, Smartphone, Building2 } from 'lucide-react';
import { CAPABILITY_STRIP_ITEMS } from '../../lib/landingConfig';

const ICONS = {
  'shield-check': ShieldCheck,
  'clipboard-check': ClipboardCheck,
  'smartphone-lock': Smartphone,
  building: Building2,
};

export default function CapabilityStrip() {
  return (
    <section id="capabilities" className="bg-surface-muted border-y border-border py-10">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CAPABILITY_STRIP_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || ShieldCheck;
            return (
              <div key={item.id} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-surface border border-border flex items-center justify-center text-primary shrink-0">
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="text-[14px] leading-[20px] font-medium text-text-primary">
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
