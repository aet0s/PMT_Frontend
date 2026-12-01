// client/src/components/Landing/SecuritySection.jsx
import React from 'react';
import {
  KeyRound,
  MonitorSmartphone,
  FileSearch,
  ShieldCheck,
  Building2,
  BellRing,
  Download
} from 'lucide-react';
import { SECURITY_CONTROLS } from '../../lib/landingConfig';

const ICONS = {
  'totp-2fa': KeyRound,
  'session-control': MonitorSmartphone,
  'audit-trail': FileSearch,
  'rbac-matrix': ShieldCheck,
  'tenant-isolation': Building2,
  'push-alerts': BellRing,
  'export-controls': Download
};

export default function SecuritySection() {
  return (
    <section
      id="security"
      aria-labelledby="security-heading"
      className="bg-surface-muted py-24 lg:py-32 border-b border-border"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
            Security &amp; Governance
          </p>
          <h2
            id="security-heading"
            className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Controls built for enterprise accountability
          </h2>
          <p className="mt-3 text-base text-text-secondary leading-relaxed">
            Every security mechanism listed below is implemented and enforced in the TaskFlow
            application server and permission registry.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SECURITY_CONTROLS.map((ctrl) => {
            const Icon = ICONS[ctrl.id] || ShieldCheck;
            return (
              <div
                key={ctrl.id}
                className="rounded-2xl border border-border bg-surface p-6 shadow-2xs space-y-3"
              >
                <div className="w-9 h-9 rounded-lg bg-primary-tint text-primary flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-text-primary">{ctrl.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{ctrl.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
