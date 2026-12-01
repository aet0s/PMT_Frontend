// client/src/components/Landing/RolesSection.jsx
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
  Minus,
} from 'lucide-react';
import { ROLES_DATA } from '../../lib/landingConfig';

const ROLE_META = {
  owner: { Icon: Crown, chip: 'bg-primary text-white', scope: ['Boards', 'Roles', '2FA', 'Audit'] },
  admin: { Icon: ShieldAlert, chip: 'bg-landing-indigo text-white', scope: ['Boards', 'Roles', '2FA', 'Audit'] },
  pm: { Icon: Briefcase, chip: 'bg-landing-cyan text-white', scope: ['Boards', 'Tasks', 'Tracker', 'Reports'] },
  lead: { Icon: Users, chip: 'bg-success text-white', scope: ['Boards', 'Tasks', 'Tracker'] },
  member: { Icon: UserCheck, chip: 'bg-primary text-white', scope: ['Tasks', 'Tracker', 'Notes'] },
  viewer: { Icon: Eye, chip: 'bg-landing-indigo text-white', scope: ['Read Boards', 'Dashboards'] },
  auditor: { Icon: FileSearch, chip: 'bg-warning text-white', scope: ['Audit Log', 'Reports'] },
  guest: { Icon: UserPlus, chip: 'bg-landing-cyan text-white', scope: ['Shared Boards'] },
};

const MATRIX_COLS = ['Boards', 'Tasks', 'Tracker', 'Audit Log'];

export default function RolesSection() {
  const [selectedKey, setSelectedKey] = useState('pm');
  const activeRole = ROLES_DATA.find((r) => r.key === selectedKey) || ROLES_DATA[2];

  const handleTabKeyDown = (e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % ROLES_DATA.length
        : (idx - 1 + ROLES_DATA.length) % ROLES_DATA.length;
    const nextRole = ROLES_DATA[nextIdx];
    setSelectedKey(nextRole.key);
    document.getElementById(`role-tab-${nextRole.key}`)?.focus();
  };

  const permissionChecks = {
    owner: [true, true, true, true],
    admin: [true, true, true, true],
    pm: [true, true, true, false],
    lead: [true, true, true, false],
    member: [false, true, true, false],
    viewer: [true, false, false, false],
    auditor: [true, false, false, true],
    guest: [true, false, false, false],
  }[activeRole.key] || [true, false, false, false];

  return (
    <section id="roles" className="bg-landing-wash-indigo border-y border-landing-indigo/15 py-20 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-landing-indigo/25 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-landing-indigo" aria-hidden="true" />
            <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-landing-indigo">
              Role-Based Access Control
            </span>
          </div>
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px] font-bold text-text-primary text-balance">
            The right access for <span className="font-light landing-gradient-text">every role</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
            Assign predefined enterprise roles so every team member sees and modifies only what their responsibility requires.
          </p>
        </div>

        {/* 8 Role Pill-Cards with Coloured Icon Chips */}
        <div
          role="tablist"
          aria-label="Workspace roles"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3"
        >
          {ROLES_DATA.map((role, idx) => {
            const isSelected = role.key === activeRole.key;
            const meta = ROLE_META[role.key] || ROLE_META.member;
            const Icon = meta.Icon;
            return (
              <button
                key={role.key}
                type="button"
                role="tab"
                id={`role-tab-${role.key}`}
                aria-selected={isSelected}
                aria-controls="role-detail-panel"
                onClick={() => setSelectedKey(role.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`text-left p-3.5 min-h-[48px] rounded-2xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'bg-surface border-primary landing-shadow-soft -translate-y-0.5'
                    : 'bg-surface/75 border-border hover:border-primary/50 hover:bg-surface'
                }`}
              >
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center mb-2.5 ${meta.chip}`}>
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[13px] leading-[18px] font-semibold block ${
                    isSelected ? 'text-primary-text' : 'text-text-primary'
                  }`}
                >
                  {role.title}
                </span>
                <span className="text-[12px] leading-[16px] font-normal text-text-muted mt-0.5 block truncate">
                  {role.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Role Detail Panel + Mini Permission Matrix */}
        <div
          id="role-detail-panel"
          role="tabpanel"
          aria-labelledby={`role-tab-${activeRole.key}`}
          className="mt-6 p-6 sm:p-8 rounded-3xl bg-surface border border-primary/20 landing-shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
            <div>
              <h3 className="text-[22px] leading-[30px] font-bold text-text-primary">
                {activeRole.title}
              </h3>
              <p className="text-[15px] leading-[23px] text-text-secondary mt-1">
                {activeRole.subtitle}
              </p>
            </div>
            <span className="text-[12px] leading-[16px] font-semibold px-3.5 py-1.5 rounded-full bg-primary-tint text-primary-text shrink-0">
              {activeRole.capabilities.length} capabilities
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeRole.capabilities.map((cap) => (
                <div key={cap} className="flex items-start gap-3 p-3.5 rounded-2xl bg-landing-wash-blue/60 border border-primary/10">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <span className="text-[14px] leading-[22px] font-medium text-text-primary">{cap}</span>
                </div>
              ))}
            </div>

            {/* Mini Permission Matrix */}
            <div className="lg:col-span-4 rounded-2xl bg-landing-wash-indigo/60 border border-landing-indigo/15 p-4">
              <div className="text-[12px] leading-[16px] uppercase tracking-[0.06em] font-semibold text-landing-indigo mb-3">
                Access Scope
              </div>
              <div className="space-y-2.5">
                {MATRIX_COLS.map((col, i) => {
                  const allowed = permissionChecks[i];
                  return (
                    <div key={col} className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface border border-border">
                      <span className="text-[13px] font-medium text-text-primary">{col}</span>
                      {allowed ? (
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-success-text bg-success-tint px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Allowed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-text-muted bg-surface-muted px-2 py-0.5 rounded-full">
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          Scoped
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
