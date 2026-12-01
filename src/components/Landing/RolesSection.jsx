// client/src/components/Landing/RolesSection.jsx
import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ROLES_DATA } from '../../lib/landingConfig';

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

  return (
    <section id="roles" className="bg-surface py-16 lg:py-[120px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
            The right access for <span className="font-light">every role</span>
          </h2>
          <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
            Assign predefined enterprise roles so every team member sees and modifies only what their responsibility requires.
          </p>
        </div>

        {/* 8 Role Cards */}
        <div
          role="tablist"
          aria-label="Workspace roles"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3"
        >
          {ROLES_DATA.map((role, idx) => {
            const isSelected = role.key === activeRole.key;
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
                className={`text-left p-3.5 min-h-[44px] rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'bg-primary-tint border-primary'
                    : 'bg-surface border-border hover:border-primary'
                }`}
              >
                <span
                  className={`text-[14px] leading-[20px] font-medium block ${
                    isSelected ? 'text-primary-text' : 'text-text-primary'
                  }`}
                >
                  {role.title}
                </span>
                <span
                  className={`text-[11px] leading-[14px] font-medium mt-1 block truncate ${
                    isSelected ? 'text-text-secondary' : 'text-text-muted'
                  }`}
                >
                  {role.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Role Capabilities Panel */}
        <div
          id="role-detail-panel"
          role="tabpanel"
          aria-labelledby={`role-tab-${activeRole.key}`}
          className="mt-6 p-6 rounded-2xl bg-surface-muted border border-border"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">
                {activeRole.title}
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-0.5">
                {activeRole.subtitle}
              </p>
            </div>
            <span className="text-[12px] leading-[16px] font-medium px-3 py-1 rounded-full bg-surface border border-border text-text-muted shrink-0">
              {activeRole.capabilities.length} capabilities
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
            {activeRole.capabilities.map((cap) => (
              <div key={cap} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <span className="text-[14px] leading-[22px] text-text-primary">{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
