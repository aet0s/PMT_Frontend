// client/src/components/Landing/RolesSection.jsx
// Modern split interactive RBAC access simulator: vertical role rail + live visual permission matrix.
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

const ROLE_META = {
  owner: { Icon: Crown, chip: 'bg-primary text-white', level: 'Full Org Control' },
  admin: { Icon: ShieldAlert, chip: 'bg-landing-indigo text-white', level: 'Org Administration' },
  pm: { Icon: Briefcase, chip: 'bg-landing-cyan text-white', level: 'Project Delivery' },
  lead: { Icon: Users, chip: 'bg-success text-white', level: 'Team Execution' },
  member: { Icon: UserCheck, chip: 'bg-primary text-white', level: 'Task Contributor' },
  viewer: { Icon: Eye, chip: 'bg-landing-indigo text-white', level: 'Read-Only Visibility' },
  auditor: { Icon: FileSearch, chip: 'bg-warning text-white', level: 'Compliance & Logs' },
  guest: { Icon: UserPlus, chip: 'bg-landing-cyan text-white', level: 'External Scoped' },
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

export default function RolesSection() {
  const [selectedKey, setSelectedKey] = useState('pm');
  const activeRole = ROLES_DATA.find((r) => r.key === selectedKey) || ROLES_DATA[2];
  const activeMeta = ROLE_META[activeRole.key] || ROLE_META.member;
  const ActiveIcon = activeMeta.Icon;
  const matrixValues = ROLE_MATRIX[activeRole.key] || ROLE_MATRIX.member;

  const handleTabKeyDown = (e, idx) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const nextIdx = forward
      ? (idx + 1) % ROLES_DATA.length
      : (idx - 1 + ROLES_DATA.length) % ROLES_DATA.length;
    const nextRole = ROLES_DATA[nextIdx];
    setSelectedKey(nextRole.key);
    document.getElementById(`role-tab-${nextRole.key}`)?.focus();
  };

  return (
    <section id="roles" className="bg-landing-wash-indigo/70 border-y border-landing-indigo/15 py-20 lg:py-28">
      <div className="max-w-[1180px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[54px] lg:leading-[60px] font-bold text-text-primary text-balance">
            The right access for <span className="font-light landing-gradient-text">every role</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
            Assign predefined enterprise roles so every team member sees and modifies only what their responsibility requires.
          </p>
        </div>

        {/* Split Interactive Access Simulator */}
        <div className="rounded-[28px] bg-surface border border-landing-indigo/20 landing-shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Rail: 8 Roles */}
          <div
            role="tablist"
            aria-label="Workspace roles"
            className="lg:col-span-5 bg-landing-wash-blue/60 border-b lg:border-b-0 lg:border-r border-border p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-1 gap-2"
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
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'bg-surface border-primary/40 shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-surface/70 hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.chip}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className={`text-[14px] font-bold block truncate ${isSelected ? 'text-primary-text' : 'text-text-primary'}`}>
                        {role.title}
                      </span>
                      <span className="text-[12px] text-text-muted block truncate">{role.shortDesc}</span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 hidden lg:block transition-transform ${
                      isSelected ? 'text-primary translate-x-0.5' : 'text-text-muted/50'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Stage: Visual Permission Matrix + Key Scopes */}
          <div
            id="role-detail-panel"
            role="tabpanel"
            aria-labelledby={`role-tab-${activeRole.key}`}
            className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-surface"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-border">
                <div className="flex items-center gap-3.5">
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${activeMeta.chip}`}>
                    <ActiveIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[22px] leading-[28px] font-bold text-text-primary">{activeRole.title}</h3>
                    <p className="text-[14px] text-text-secondary mt-0.5">{activeRole.subtitle}</p>
                  </div>
                </div>
                <span className="text-[12px] font-semibold px-3 py-1 rounded-full bg-landing-wash-indigo text-landing-indigo shrink-0">
                  {activeMeta.level}
                </span>
              </div>

              {/* 6-Tile Visual Permission Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6">
                {PERMISSION_SCOPES.map((scope, i) => {
                  const level = matrixValues[i] || 'Locked';
                  const isLocked = level === 'Locked';
                  return (
                    <div
                      key={scope.key}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-surface-muted/60 border border-border/80"
                    >
                      <span className="text-[14px] font-semibold text-text-primary">{scope.label}</span>
                      <span className={`inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${ACCESS_BADGE[level]}`}>
                        {isLocked ? (
                          <Lock className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        )}
                        {level}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Concise 2-item Key Highlights */}
            <div className="pt-4 border-t border-border/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeRole.capabilities.slice(0, 2).map((cap) => (
                <div key={cap} className="flex items-start gap-2.5 text-[13px] leading-[19px] text-text-secondary">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
