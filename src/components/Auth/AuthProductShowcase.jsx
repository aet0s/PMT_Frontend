import React from 'react';
import { Sparkles, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';
import { MeridianLogoMark } from '../shared/MeridianLogo';

export default function AuthProductShowcase({
  badge = 'Agile Project Workspace',
  title = 'Organize projects, plan sprints, and ship work together.',
  description = 'The all-in-one workspace designed for modern engineering and product teams to track backlogs, plan sprints, and deliver with clarity.',
}) {
  return (
    <div className="w-full h-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-landing-wash-blue via-surface-muted to-landing-wash-indigo/60 select-none overflow-hidden relative min-w-0">
      {/* Subtle dot grid background */}
      <div className="absolute inset-0 landing-dot-grid opacity-55 pointer-events-none" aria-hidden="true" />

      {/* Top: Brand + Headline */}
      <div className="relative z-10 shrink-0 min-w-0 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-surface border border-border/80 text-text-primary flex items-center justify-center shadow-xs shrink-0">
            <MeridianLogoMark size={22} variant="brand" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-text-primary">
                Meridian
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-primary-tint text-primary-text border border-primary/20">
                Enterprise
              </span>
            </div>
            <p className="text-[11px] text-text-muted truncate">
              Collaborative Project &amp; Sprint Management
            </p>
          </div>
        </div>

        <div className="space-y-2.5 max-w-lg">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-primary/20 text-primary-text text-[11px] font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>{badge}</span>
          </div>
          <h1 className="text-2xl lg:text-[28px] font-extrabold text-text-primary tracking-tight leading-[1.22] text-balance">
            {title}
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Center: Editorial Product Illustration */}
      <div className="relative z-10 flex-1 flex items-center justify-center my-4 min-h-0">
        <div className="w-full max-w-[480px] max-h-full rounded-3xl overflow-hidden border border-primary/15 shadow-md bg-surface">
          <img
            src="/auth-illustration.jpg"
            alt="Meridian project boards, team collaboration, and velocity curve"
            className="w-full h-auto max-h-[380px] object-cover block"
          />
        </div>
      </div>

      {/* Bottom: Compact Trust Strip */}
      <div className="relative z-10 shrink-0 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs text-text-secondary">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>SOC 2 &amp; 2FA Protected</span>
        </div>
        <div className="flex items-center gap-2 font-medium">
          <Lock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>256-bit AES Encryption</span>
        </div>
        <div className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
          <span>99.99% Uptime SLA</span>
        </div>
      </div>
    </div>
  );
}
