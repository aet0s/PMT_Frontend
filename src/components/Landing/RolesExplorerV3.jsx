// client/src/components/Landing/RolesExplorerV3.jsx
// Role name marquee + interactive 8-role explorer + animated permission matrix + demo team badges.

import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  ShieldAlert,
  Briefcase,
  Users,
  UserCheck,
  Eye,
  FileSearch,
  UserPlus,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { ROLES_DATA } from '../../lib/landingConfig';
import { BUILT_FOR_AUDIENCES } from '../../lib/landingDataV3';

const ROLE_META = {
  owner: { Icon: Crown, chip: 'bg-primary text-white', level: 'Full Org Control', member: 'Ananya Deshmukh', initials: 'AD' },
  admin: { Icon: ShieldAlert, chip: 'bg-indigo-600 text-white', level: 'Org Administration', member: 'Rohan Kulkarni', initials: 'RK' },
  pm: { Icon: Briefcase, chip: 'bg-primary text-white', level: 'Project Delivery', member: 'Meera Nair', initials: 'MN' },
  lead: { Icon: Users, chip: 'bg-success-tint text-success-text', level: 'Team Execution', member: 'Arjun Verma', initials: 'AV' },
  member: { Icon: UserCheck, chip: 'bg-blue-600 text-white', level: 'Task Contributor', member: 'Kabir Malhotra', initials: 'KM' },
  viewer: { Icon: Eye, chip: 'bg-indigo-600 text-white', level: 'Read-Only Visibility', member: 'Divya Menon', initials: 'DM' },
  auditor: { Icon: FileSearch, chip: 'bg-warning-tint text-warning-text', level: 'Compliance & Logs', member: 'Tarun Joshi', initials: 'TJ' },
  guest: { Icon: UserPlus, chip: 'bg-rose-600 text-white', level: 'External Scoped', member: 'Elena Vance', initials: 'EV' },
};

const PERMISSION_SCOPES = [
  { key: 'boards', label: 'Boards & Lists' },
  { key: 'tasks', label: 'Cards & Tasks' },
  { key: 'tracker', label: 'Daily Tracker' },
  { key: 'reports', label: 'Delivery Reports' },
  { key: 'audit', label: 'Audit Ledger' },
  { key: 'security', label: '2FA & Roles' },
];

const ROLE_MATRIX = {
  owner: ['Full', 'Full', 'Full', 'Full', 'Full', 'Full'],
  admin: ['Full', 'Full', 'Full', 'Full', 'Read', 'Full'],
  pm: ['Full', 'Full', 'Full', 'Full', 'Scoped', 'Locked'],
  lead: ['Write', 'Full', 'Full', 'Read', 'Locked', 'Locked'],
  member: ['Read', 'Write', 'Write', 'Locked', 'Locked', 'Locked'],
  viewer: ['Read', 'Read', 'Read', 'Read', 'Locked', 'Locked'],
  auditor: ['Read', 'Read', 'Read', 'Export', 'Full', 'Locked'],
  guest: ['Scoped', 'Scoped', 'Locked', 'Locked', 'Locked', 'Locked'],
};

const ACCESS_BADGE = {
  Full: 'bg-success-tint text-success-text',
  Write: 'bg-primary-tint text-primary-text',
  Export: 'bg-primary-tint text-primary-text',
  Read: 'bg-info-tint text-info-text',
  Scoped: 'bg-warning-tint text-warning-text',
  Locked: 'bg-surface-muted text-text-muted',
};

export default function RolesExplorerV3() {
  const [selectedKey, setSelectedKey] = useState('pm');
  const activeRole = ROLES_DATA.find((r) => r.key === selectedKey) || ROLES_DATA[2];
  const activeMeta = ROLE_META[activeRole.key] || ROLE_META.member;
  const ActiveIcon = activeMeta.Icon;
  const matrixValues = ROLE_MATRIX[activeRole.key] || ROLE_MATRIX.member;

  const handleTabKeyDown = (e, idx) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const nextIdx = forward
      ? (idx + 1) % ROLES_DATA.length
      : (idx - 1 + ROLES_DATA.length) % ROLES_DATA.length;
    const nextRole = ROLES_DATA[nextIdx];
    setSelectedKey(nextRole.key);
    document.getElementById(`role-v3-tab-${nextRole.key}`)?.focus();
  };

  return (
    <section
      id="roles"
      data-flow-anchor="roles"
      data-flow-side="left"
      className="relative z-10 py-10 lg:py-14"
    >
      {/* Role names marquee */}
      <div className="landing-marquee-group landing-marquee-mask overflow-hidden mb-14 py-2" aria-hidden="true">
        <div className="landing-marquee-track-left flex items-center gap-4">
          {[...ROLES_DATA, ...ROLES_DATA].map((r, i) => (
            <span
              key={`${r.key}-${i}`}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-surface border border-border text-[14px] font-semibold text-text-primary shrink-0 shadow-2xs"
            >
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>{r.title}</span>
              <span className="landing-font-mono text-[11px] text-text-muted">{r.shortDesc}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Role-based access control
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[50px] lg:text-[56px] font-extrabold text-text-primary text-balance">
            The right access for <span className="font-light landing-gradient-text">every role.</span>
          </h2>
          <p className="text-[16px] sm:text-[17px] leading-[26px] text-text-secondary mt-3">
            Inspect how each of Meridian’s 8 built-in roles scopes permissions across boards, Daily Tracker, reports, and audit logs.
          </p>
        </div>

        <div className="rounded-[28px] bg-surface border border-border/90 landing-shadow-v3 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Rail */}
          <div
            role="tablist"
            aria-label="Workspace roles"
            className="lg:col-span-5 bg-surface-muted/70 border-b lg:border-b-0 lg:border-r border-border p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-1 gap-2"
          >
            {ROLES_DATA.map((role, idx) => {
              const isSelected = role.key === activeRole.key;
              const meta = ROLE_META[role.key] || ROLE_META.member;
              const Icon = meta.Icon;
              return (
                <button
                  key={role.key}
                  id={`role-v3-tab-${role.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`role-v3-panel-${role.key}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedKey(role.key)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isSelected
                    ? 'bg-surface border-primary/40 shadow-xs'
                    : 'bg-transparent border-transparent hover:bg-surface/80'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.chip}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-text-primary truncate">{role.title}</div>
                      <div className="text-[11px] text-text-muted truncate hidden sm:block">{role.shortDesc}</div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 hidden lg:block ${isSelected ? 'text-primary' : 'text-text-muted/40'}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Panel */}
          <div
            id={`role-v3-panel-${activeRole.key}`}
            role="tabpanel"
            aria-labelledby={`role-v3-tab-${activeRole.key}`}
            className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${activeMeta.chip}`}>
                    <ActiveIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[22px] font-bold text-text-primary">{activeRole.title}</h3>
                    <p className="landing-font-mono text-[11px] uppercase tracking-[0.1em] text-primary-text font-semibold">
                      {activeMeta.level}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-muted border border-border text-[12px] text-text-secondary">
                  <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${activeMeta.chip}`}>
                    {activeMeta.initials}
                  </span>
                  <span>{activeMeta.member}</span>
                </div>
              </div>

              <p className="text-[15px] leading-[24px] text-text-secondary mt-4">
                {activeRole.subtitle}
              </p>

              {/* Permission matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-6">
                {PERMISSION_SCOPES.map((scope, sIdx) => {
                  const level = matrixValues[sIdx] || 'Locked';
                  return (
                    <div
                      key={scope.key}
                      className="rounded-xl border border-border bg-surface-muted/50 px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-[12px] font-medium text-text-primary truncate">{scope.label}</span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 inline-flex items-center gap-1 ${ACCESS_BADGE[level]}`}>
                        {level === 'Locked' && <Lock className="w-2.5 h-2.5" aria-hidden="true" />}
                        {level}
                      </span>
                    </div>
                  );
                })}
              </div>

              <ul className="space-y-2.5 mt-6 pt-5 border-t border-border">
                {activeRole.capabilities.map((cap, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[14px] leading-[21px] text-text-secondary">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Compact text-only "Built for" 3-column strip (replaces standalone Use-cases section) */}
        <div className="mt-12 pt-10 border-t border-border-strong/60">
          <p className="landing-font-mono text-[11px] tracking-[0.14em] uppercase text-text-muted font-semibold mb-5">
            Built for structured teams
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BUILT_FOR_AUDIENCES.map((item, idx) => {
              const Icon = idx === 0 ? Briefcase : idx === 1 ? Users : FileSearch;
              return (
                <div key={item.id} className="rounded-2xl bg-surface/85 border border-border/80 p-5 flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h4 className="text-[16px] font-bold text-text-primary">{item.title}</h4>
                    <p className="text-[13px] leading-[20px] text-text-secondary mt-1">{item.outcome}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
