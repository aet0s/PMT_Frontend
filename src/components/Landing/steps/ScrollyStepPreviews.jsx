// client/src/components/Landing/steps/ScrollyStepPreviews.jsx
// Real TaskFlow PMT application screenshots framed for the Deep Ink scrollytelling section.
import React from 'react';

const STEP_SCREENSHOTS = [
  {
    src: '/landing/step-1-board.png',
    alt: 'Meridian Kanban board showing To Do and In Progress columns, labels, checklists, and member avatars',
    label: 'Board View',
  },
  {
    src: '/landing/step-2-card-detail.png',
    alt: 'Meridian card detail modal showing task stages, assigners, checklist progress, and comments thread',
    label: 'Card Detail',
  },
  {
    src: '/landing/step-3-daily-tracker.png',
    alt: 'Meridian Daily Tracker showing active tasks, daily update status, and team activity',
    label: 'Daily Tracker',
  },
  {
    src: '/landing/step-4-audit-log.png',
    alt: 'Meridian Enterprise Audit Log showing append-only ledger integrity and timestamped activity records',
    label: 'Audit Log',
  },
  {
    src: '/landing/step-5-reports.png',
    alt: 'Meridian Company Consolidated Report showing task status distribution and 7-day velocity metrics',
    label: 'Delivery Reports',
  },
];

export default function ScrollyStepPreview({ stepIndex = 0, reducedMotion = false }) {
  const active = Math.max(0, Math.min(STEP_SCREENSHOTS.length - 1, stepIndex));

  return (
    <div className="rounded-3xl border border-landing-ink-border bg-surface text-text-primary landing-shadow-ink overflow-hidden">
      <div className="px-5 py-3 bg-landing-wash-blue border-b border-border flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-danger/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-success/70" />
        </div>
        <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text">
          {STEP_SCREENSHOTS[active].label}
        </span>
      </div>

      <div className="relative w-full aspect-[16/10] bg-surface-muted overflow-hidden">
        {STEP_SCREENSHOTS.map((item, idx) => {
          const isCurrent = idx === active;
          return (
            <img
              key={item.src}
              src={item.src}
              alt={item.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              aria-hidden={!isCurrent}
              className={`absolute inset-0 w-full h-full object-contain object-center ${
                reducedMotion ? '' : 'transition-opacity duration-300 ease-out'
              } ${isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
            />
          );
        })}
      </div>
    </div>
  );
}
