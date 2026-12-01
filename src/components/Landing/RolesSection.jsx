// client/src/components/Landing/RolesSection.jsx
import React, { useState } from 'react';
import { Check, Shield } from 'lucide-react';
import { SYSTEM_ROLES } from '../../lib/landingConfig';

export default function RolesSection() {
  const [selectedId, setSelectedId] = useState(SYSTEM_ROLES[0].id);
  const activeRole = SYSTEM_ROLES.find((r) => r.id === selectedId) || SYSTEM_ROLES[0];

  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = SYSTEM_ROLES[(index + 1) % SYSTEM_ROLES.length];
      setSelectedId(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = SYSTEM_ROLES[(index - 1 + SYSTEM_ROLES.length) % SYSTEM_ROLES.length];
      setSelectedId(prev.id);
    }
  };

  return (
    <section
      id="roles"
      aria-labelledby="roles-heading"
      className="bg-surface py-24 lg:py-32 border-b border-border"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
            Access Control
          </p>
          <h2
            id="roles-heading"
            className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            The right access for every role
          </h2>
          <p className="mt-3 text-base text-text-secondary leading-relaxed">
            Eight built-in system roles derived from a single permission registry, plus custom roles
            configurable by workspace administrators.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div
          role="tablist"
          aria-label="System roles"
          className="flex flex-wrap gap-2 mb-6"
        >
          {SYSTEM_ROLES.map((role, index) => {
            const isSelected = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                id={`role-tab-${role.id}`}
                aria-selected={isSelected}
                aria-controls={`role-panel-${role.id}`}
                onClick={() => setSelectedId(role.id)}
                onMouseEnter={() => setSelectedId(role.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus ${
                  isSelected
                    ? 'bg-primary text-white border-primary shadow-2xs'
                    : 'bg-surface text-text-secondary border-border hover:border-border-strong hover:text-text-primary'
                }`}
              >
                {role.name}
              </button>
            );
          })}
        </div>

        {/* Selected Role Details */}
        <div
          id={`role-panel-${activeRole.id}`}
          role="tabpanel"
          aria-labelledby={`role-tab-${activeRole.id}`}
          className="rounded-2xl border border-border bg-surface-muted p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-surface border border-border text-xs font-medium text-text-secondary">
              <Shield className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>
                Rank {activeRole.rank} · {activeRole.editable ? 'Editable policy' : 'Immutable system role'}
              </span>
            </div>
            <h3 className="text-2xl font-semibold text-text-primary">{activeRole.name}</h3>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              {activeRole.summary}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted mb-3">
              Verified Capabilities
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeRole.capabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm text-text-primary"
                >
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
