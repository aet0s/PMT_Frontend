// client/src/components/Landing/steps/ScrollyStepPreviews.jsx
// High-legibility product previews (>= 12px text) framed for the Deep Ink scrollytelling section.
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Download } from 'lucide-react';
import { DAILY_TRACKER_STATES } from '../../../lib/landingConfig';

function BrowserFrame({ address, badge, accentTone = 'blue', children }) {
  const badgeClasses = {
    blue: 'bg-primary-tint text-primary-text',
    indigo: 'bg-landing-wash-indigo text-landing-indigo',
    mint: 'bg-success-tint text-success-text',
    amber: 'bg-warning-tint text-warning-text',
    cyan: 'bg-landing-wash-cyan text-landing-cyan',
  }[accentTone] || 'bg-primary-tint text-primary-text';

  return (
    <div className="rounded-3xl border border-landing-ink-border bg-surface text-text-primary landing-shadow-ink overflow-hidden">
      <div className="px-5 py-3.5 bg-landing-wash-blue border-b border-border flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-danger/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-success/70" />
        </div>
        <div className="px-3.5 py-1 rounded-lg bg-surface border border-border text-text-secondary text-[12px] leading-[16px] font-medium truncate">
          {address}
        </div>
        <span className={`text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${badgeClasses}`}>
          {badge}
        </span>
      </div>
      {children}
    </div>
  );
}

function Step1BoardPreview() {
  return (
    <BrowserFrame address="pmtmgmt.solarman.in/w/infrastructure-q4/board" badge="Q4 Delivery" accentTone="blue">
      <div className="p-5 sm:p-6 bg-landing-wash-blue/50 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* To Do */}
        <div className="bg-surface rounded-2xl border border-border p-3.5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <span className="text-[13px] leading-[18px] font-semibold text-text-primary">To Do</span>
            <span className="text-[12px] leading-[16px] font-semibold text-primary-text px-2 py-0.5 rounded-full bg-primary-tint tabular-nums">3</span>
          </div>
          <div className="p-3.5 rounded-xl bg-landing-wash-blue border border-primary/15 space-y-2">
            <span className="inline-block text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">Compliance</span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">ISO access review</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 18</span>
              <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-semibold">AK</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-surface-muted border border-border space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-info-tint text-info-text">
              <span className="w-1.5 h-1.5 rounded-full bg-info" aria-hidden="true" />
              Engineering
            </span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">Failover drill</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 20</span>
              <span className="w-6 h-6 rounded-full bg-landing-indigo text-white flex items-center justify-center text-[11px] font-semibold">RM</span>
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-surface rounded-2xl border border-border p-3.5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <span className="text-[13px] leading-[18px] font-semibold text-text-primary">In Progress</span>
            <span className="text-[12px] leading-[16px] font-semibold text-warning-text px-2 py-0.5 rounded-full bg-warning-tint tabular-nums">2</span>
          </div>
          <div className="p-3.5 rounded-xl bg-landing-wash-indigo border border-landing-indigo/20 space-y-2">
            <span className="inline-block text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">Infrastructure</span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">API migration</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 14</span>
              <span className="w-6 h-6 rounded-full bg-landing-cyan text-white flex items-center justify-center text-[11px] font-semibold">SP</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-danger-tint/40 border border-danger/20 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-danger-tint text-danger-text">
              <span className="w-1.5 h-1.5 rounded-full bg-danger" aria-hidden="true" />
              Blocked
            </span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">Vendor sign-off</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 12</span>
              <span className="w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center text-[11px] font-semibold text-text-secondary">NK</span>
            </div>
          </div>
        </div>

        {/* Done */}
        <div className="bg-surface rounded-2xl border border-border p-3.5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <span className="text-[13px] leading-[18px] font-semibold text-text-primary">Done</span>
            <span className="text-[12px] leading-[16px] font-semibold text-success-text px-2 py-0.5 rounded-full bg-success-tint tabular-nums">4</span>
          </div>
          <div className="p-3.5 rounded-xl bg-landing-wash-mint border border-success/20 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-success-tint text-success-text">
              <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
              Verified
            </span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">SSO policy</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 06</span>
              <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-semibold">AK</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-surface-muted border border-border space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-success-tint text-success-text">
              <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
              Verified
            </span>
            <p className="text-[13px] leading-[18px] font-semibold text-text-primary">Site checklist</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">Dec 04</span>
              <span className="w-6 h-6 rounded-full bg-landing-indigo text-white flex items-center justify-center text-[11px] font-semibold">RM</span>
            </div>
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}

function Step2AssignPreview() {
  return (
    <BrowserFrame address="pmtmgmt.solarman.in/cards/TF-204" badge="TF-204" accentTone="indigo">
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">
                Infrastructure
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-info-tint text-info-text">
                <span className="w-1.5 h-1.5 rounded-full bg-info" aria-hidden="true" />
                In Progress
              </span>
            </div>
            <h4 className="text-[20px] leading-[28px] font-bold text-text-primary">API gateway migration</h4>
          </div>

          <div className="flex items-center gap-5">
            <div>
              <span className="text-[12px] leading-[16px] font-medium text-text-muted block mb-1">Assignees</span>
              <div className="flex -space-x-1.5">
                <span className="w-7 h-7 rounded-full bg-primary text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">SP</span>
                <span className="w-7 h-7 rounded-full bg-landing-indigo text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">AK</span>
                <span className="w-7 h-7 rounded-full bg-landing-cyan text-white border-2 border-surface flex items-center justify-center text-[11px] font-semibold">RM</span>
              </div>
            </div>
            <div>
              <span className="text-[12px] leading-[16px] font-medium text-text-muted block mb-1">Due date</span>
              <span className="text-[13px] leading-[18px] font-semibold text-text-primary tabular-nums">Dec 14, 2026</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-semibold shrink-0 mt-0.5">AK</span>
            <div className="flex-1 p-3.5 rounded-2xl bg-landing-wash-blue border border-primary/15">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[13px] leading-[18px] font-semibold text-text-primary">Ananya Kulkarni · Project Manager</span>
                <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">09:40</span>
              </div>
              <p className="text-[14px] leading-[22px] text-text-secondary">
                <span className="px-1.5 py-0.5 rounded bg-primary-tint text-primary-text font-semibold">@spatel</span>{' '}
                please confirm TLS certificate rotation is staged before tonight&apos;s cutover window.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 pl-6 sm:pl-8 border-l-2 border-primary/30 ml-3.5">
            <span className="w-7 h-7 rounded-full bg-landing-cyan text-white flex items-center justify-center text-[11px] font-semibold shrink-0 mt-0.5">SP</span>
            <div className="flex-1 p-3.5 rounded-2xl bg-surface border border-border">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[13px] leading-[18px] font-semibold text-text-primary">Siddharth Patel · Team Lead</span>
                <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">10:12</span>
              </div>
              <p className="text-[14px] leading-[22px] text-text-secondary">
                <span className="px-1.5 py-0.5 rounded bg-primary-tint text-primary-text font-semibold">@akulkarni</span>{' '}
                staged and verified on staging cluster.{' '}
                <span className="px-1.5 py-0.5 rounded bg-primary-tint text-primary-text font-semibold">@rmehta</span>{' '}
                is running the final smoke suite now.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <div className="px-4 py-2.5 rounded-xl bg-surface-muted border border-border text-[13px] text-text-muted">
            Write an update or type @ to mention a teammate...
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}

const TONE_CHIP_CLASSES = {
  success: 'bg-success-tint text-success-text',
  danger: 'bg-danger-tint text-danger-text',
  warning: 'bg-warning-tint text-warning-text',
  info: 'bg-info-tint text-info-text',
  neutral: 'bg-surface-muted text-text-muted border border-border',
};

const TONE_DOT_CLASSES = {
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-info',
  neutral: 'bg-border-strong',
};

function Step3TrackerPreview({ reducedMotion }) {
  const [ratio, setRatio] = useState(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      setRatio(1);
      return undefined;
    }
    let start = null;
    let raf = null;
    const duration = 450;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      setRatio(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const people = [
    { initials: 'SP', name: 'Siddharth Patel', task: 'API gateway migration · TF-204', state: DAILY_TRACKER_STATES[0], avatar: 'bg-primary text-white' },
    { initials: 'NK', name: 'Neha Kapoor', task: 'Vendor security sign-off · Awaiting legal review', state: DAILY_TRACKER_STATES[1], avatar: 'bg-danger text-white' },
    { initials: 'RM', name: 'Rohan Mehta', task: 'Database failover drill · TF-211', state: DAILY_TRACKER_STATES[2], avatar: 'bg-landing-indigo text-white' },
    { initials: 'VJ', name: 'Vikram Joshi', task: 'Approved leave · Returns Dec 15', state: DAILY_TRACKER_STATES[3], avatar: 'bg-landing-cyan text-white' },
    { initials: 'PK', name: 'Priya Krishnan', task: 'Available for sprint allocation', state: DAILY_TRACKER_STATES[4], avatar: 'bg-surface-muted text-text-secondary border border-border' },
  ];

  return (
    <BrowserFrame address="pmtmgmt.solarman.in/daily-tracker" badge="22 members" accentTone="mint">
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {DAILY_TRACKER_STATES.map((st) => (
            <span
              key={st.key}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] leading-[16px] font-semibold ${TONE_CHIP_CLASSES[st.tone]}`}
            >
              <span className={`w-2 h-2 rounded-full ${TONE_DOT_CLASSES[st.tone]}`} aria-hidden="true" />
              {st.label}{' '}
              <span className="tabular-nums opacity-85">{Math.round(st.count * ratio)}</span>
            </span>
          ))}
        </div>

        <div className="divide-y divide-border border border-border rounded-2xl bg-surface overflow-hidden">
          {people.map((person) => (
            <div key={person.initials} className="px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${person.avatar}`}>
                  {person.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] leading-[18px] font-semibold text-text-primary truncate">{person.name}</p>
                  <p className="text-[12px] leading-[16px] font-normal text-text-muted truncate">{person.task}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] leading-[16px] font-semibold shrink-0 ${
                  TONE_CHIP_CLASSES[person.state.tone]
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${TONE_DOT_CLASSES[person.state.tone]}`} aria-hidden="true" />
                {person.state.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  );
}

function Step4ControlPreview() {
  const matrixRows = [
    { capability: 'Manage boards', admin: true, pm: true, auditor: false },
    { capability: 'Assign roles', admin: true, pm: false, auditor: false },
    { capability: 'Enforce 2FA', admin: true, pm: false, auditor: false },
    { capability: 'Read audit log', admin: true, pm: false, auditor: true },
  ];

  const auditEntries = [
    { text: 'Role updated: A. Kulkarni → PM', meta: '10:42 · Owner', active: true },
    { text: '2FA enforced for workspace', meta: '09:18 · Admin', active: false },
    { text: 'Board archived: Phase 1', meta: 'Yesterday · PM', active: false },
    { text: 'Session revoked · Chrome', meta: 'Dec 10 · Admin', active: false },
  ];

  return (
    <BrowserFrame address="pmtmgmt.solarman.in/admin/governance" badge="RBAC + Audit" accentTone="amber">
      <div className="p-5 sm:p-6 bg-landing-wash-slate grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 bg-surface border border-border rounded-2xl p-4">
          <h4 className="text-[14px] leading-[20px] font-semibold text-text-primary mb-3">Role Permissions Matrix</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-2 text-[12px] leading-[16px] font-medium text-text-muted">Capability</th>
                  <th className="py-2 px-2 text-[12px] leading-[16px] font-medium text-text-muted text-center">Admin</th>
                  <th className="py-2 px-2 text-[12px] leading-[16px] font-semibold text-primary-text text-center">PM</th>
                  <th className="py-2 pl-2 text-[12px] leading-[16px] font-medium text-text-muted text-center">Auditor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {matrixRows.map((row) => (
                  <tr key={row.capability}>
                    <td className="py-2.5 pr-2 text-[12px] leading-[16px] font-medium text-text-primary">{row.capability}</td>
                    <td className="py-2.5 px-2 text-center">
                      {row.admin ? <CheckCircle2 className="w-4 h-4 text-primary inline" aria-label="Allowed" /> : <Minus className="w-4 h-4 text-border-strong inline" aria-label="Not allowed" />}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      {row.pm ? <CheckCircle2 className="w-4 h-4 text-primary inline" aria-label="Allowed" /> : <Minus className="w-4 h-4 text-border-strong inline" aria-label="Not allowed" />}
                    </td>
                    <td className="py-2.5 pl-2 text-center">
                      {row.auditor ? <CheckCircle2 className="w-4 h-4 text-primary inline" aria-label="Allowed" /> : <Minus className="w-4 h-4 text-border-strong inline" aria-label="Not allowed" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="md:col-span-5 bg-surface border border-border rounded-2xl p-4">
          <h4 className="text-[14px] leading-[20px] font-semibold text-text-primary mb-3">Audit Log Timeline</h4>
          <div className="relative pl-4 border-l border-border space-y-3.5">
            {auditEntries.map((entry) => (
              <div key={entry.text} className="relative">
                <span
                  className={`absolute -left-[21px] top-1.5 w-2 h-2 rounded-full ${
                    entry.active ? 'bg-primary' : 'bg-border-strong'
                  }`}
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-[16px] font-medium text-text-primary">{entry.text}</p>
                <span className="text-[12px] leading-[16px] text-text-muted tabular-nums">{entry.meta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}

function Step5ReportPreview() {
  const bars = [
    { label: 'W47', h: 'h-14', cls: 'bg-primary-tint border border-primary/20' },
    { label: 'W48', h: 'h-16', cls: 'bg-primary/35' },
    { label: 'W49', h: 'h-20', cls: 'bg-primary/60' },
    { label: 'W50', h: 'h-24', cls: 'bg-primary' },
    { label: 'W51', h: 'h-28', cls: 'bg-landing-indigo', activeLabel: true },
  ];

  return (
    <BrowserFrame address="pmtmgmt.solarman.in/reports/delivery" badge="Q4 Summary" accentTone="cyan">
      <div className="p-5 sm:p-6 bg-landing-wash-blue/40 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-surface border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-[14px] leading-[20px] font-semibold text-text-primary">Tasks completed</h4>
                <p className="text-[12px] leading-[16px] text-text-muted">Weekly throughput</p>
              </div>
              <span className="text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">W47 – W51</span>
            </div>
            <div className="flex items-end gap-3 h-36 pt-4 border-b border-border pb-2">
              {bars.map((bar) => (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className={`w-full rounded-md ${bar.cls} ${bar.h}`} />
                  <span
                    className={`text-[12px] leading-[16px] font-medium tabular-nums ${
                      bar.activeLabel ? 'text-text-primary font-semibold' : 'text-text-muted'
                    }`}
                  >
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-[14px] leading-[20px] font-semibold text-text-primary">On-time delivery trend</h4>
                <p className="text-[12px] leading-[16px] text-text-muted">Milestone adherence</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-success-tint text-success-text tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                94%
              </span>
            </div>
            <div className="h-36 flex flex-col justify-between pt-2">
              <svg viewBox="0 0 260 100" className="w-full h-28 overflow-visible" aria-hidden="true">
                <line x1="0" y1="20" x2="260" y2="20" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="55" x2="260" y2="55" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="90" x2="260" y2="90" stroke="var(--color-border)" strokeWidth="1" />
                <polyline
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="10,72 70,60 130,48 190,32 250,18"
                />
                <circle cx="10" cy="72" r="4" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
                <circle cx="70" cy="60" r="4" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
                <circle cx="130" cy="48" r="4" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
                <circle cx="190" cy="32" r="4" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
                <circle cx="250" cy="18" r="4.5" fill="var(--color-landing-indigo)" />
              </svg>
              <div className="flex items-center justify-between text-[12px] leading-[16px] font-medium text-text-muted tabular-nums">
                <span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[13px] leading-[18px] font-medium text-text-secondary">
            Department readiness summary ready for leadership review
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-white text-[12px] font-semibold">
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </span>
        </div>
      </div>
    </BrowserFrame>
  );
}

export default function ScrollyStepPreview({ stepIndex, reducedMotion }) {
  switch (stepIndex) {
    case 1:
      return <Step2AssignPreview />;
    case 2:
      return <Step3TrackerPreview reducedMotion={reducedMotion} />;
    case 3:
      return <Step4ControlPreview />;
    case 4:
      return <Step5ReportPreview />;
    case 0:
    default:
      return <Step1BoardPreview />;
  }
}
