// client/src/components/Landing/CapabilityStrip.jsx
import React from 'react';
import { ShieldCheck, History, KeyRound, Building2 } from 'lucide-react';
import { LANDING_CONFIG } from '../../lib/landingConfig';

const CAPABILITIES = [
  {
    icon: ShieldCheck,
    title: 'Role-Based Access',
    detail: '8 system roles plus custom role policies'
  },
  {
    icon: History,
    title: 'Audit Trail',
    detail: 'Workspace, role, and card actions logged'
  },
  {
    icon: KeyRound,
    title: 'Two-Factor Sign-In',
    detail: 'TOTP verification and active session control'
  },
  {
    icon: Building2,
    title: 'Company Isolation',
    detail: 'Dedicated tenant boundary per organization'
  }
];

export default function CapabilityStrip() {
  return (
    <section
      aria-label="Core platform capabilities"
      className="bg-surface-muted border-b border-border py-10 sm:py-12"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-surface border border-border flex items-center justify-center text-primary shrink-0">
                <Icon className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-sm font-semibold text-text-primary">{title}</div>
                <div className="text-xs text-text-secondary mt-0.5 leading-relaxed">{detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
          <span>Built by {LANDING_CONFIG.companyName}</span>
          <span>Production domain: pmtmgmt.solarman.in</span>
        </div>
      </div>
    </section>
  );
}
