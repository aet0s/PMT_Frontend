// client/src/components/ui/Tabs.jsx
import React from 'react';

export function Tabs({ tabs = [], activeTab, onChange, className = '', ariaLabel = 'Sections' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 bg-surface-muted/80 border border-border/70 rounded-xl overflow-x-auto no-scrollbar max-w-full select-none ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => onChange && onChange(tab.id)}
            className={`group flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
              isActive
                ? tab.danger
                  ? 'bg-danger text-white shadow-xs font-bold'
                  : 'bg-surface text-primary shadow-2xs border border-border/60 font-bold'
                : tab.danger
                  ? 'text-danger hover:bg-danger-tint'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface/60'
            }`}
          >
            {tab.icon && (
              <span
                className={`shrink-0 ${
                  isActive
                    ? tab.danger
                      ? 'text-white'
                      : 'text-primary'
                    : tab.danger
                      ? 'text-danger'
                      : 'text-text-muted group-hover:text-text-secondary transition-colors'
                }`}
              >
                {React.isValidElement(tab.icon)
                  ? tab.icon
                  : React.createElement(tab.icon, { className: 'w-3.5 h-3.5' })}
              </span>
            )}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? tab.danger
                      ? 'bg-white/20 text-white'
                      : 'bg-primary-tint text-primary-text'
                    : 'bg-surface/80 text-text-muted'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
