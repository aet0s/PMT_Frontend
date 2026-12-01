// client/src/components/Landing/previews/ScrollyPreviews.jsx
import React from 'react';
import { CheckCircle2, MessageSquare, Paperclip, ShieldCheck, BarChart3, Clock } from 'lucide-react';

export function PlanBoardPreview() {
  const columns = [
    {
      name: 'To Do',
      dot: 'bg-status-todo',
      cards: [
        { code: 'OPS-14', title: 'Finalize Q3 milestone scope', tag: 'Planning', chip: 'bg-label-blue text-label-blue-text' },
        { code: 'OPS-15', title: 'Review vendor SLA checklist', tag: 'Procurement', chip: 'bg-label-slate text-label-slate-text' }
      ]
    },
    {
      name: 'In Progress',
      dot: 'bg-status-in-progress',
      cards: [
        { code: 'ENG-42', title: 'Tenant export permission guard', tag: 'Security', chip: 'bg-label-amber text-label-amber-text' }
      ]
    },
    {
      name: 'Review',
      dot: 'bg-status-review',
      cards: [
        { code: 'ENG-39', title: 'Audit timeline CSV formatter', tag: 'Backend', chip: 'bg-label-purple text-label-purple-text' }
      ]
    },
    {
      name: 'Done',
      dot: 'bg-status-done',
      cards: [
        { code: 'ENG-36', title: 'TOTP 2FA recovery flow', tag: 'Verified', chip: 'bg-label-green text-label-green-text' }
      ]
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <div className="text-xs font-semibold text-text-primary">Q3 Delivery Board</div>
          <div className="text-[11px] text-text-muted">4 workflow stages · Automatic stage timestamps</div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary-tint text-primary-text">
          Active Sprint
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {columns.map((col) => (
          <div key={col.name} className="rounded-xl bg-surface-muted border border-border p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${col.dot}`} aria-hidden="true" />
                {col.name}
              </span>
              <span className="text-text-muted">{col.cards.length}</span>
            </div>
            {col.cards.map((card) => (
              <div
                key={card.code}
                className="rounded-lg bg-surface border border-border p-2.5 shadow-2xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-medium text-text-muted">{card.code}</span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${card.chip}`}>
                    {card.tag}
                  </span>
                </div>
                <div className="text-xs font-medium text-text-primary leading-snug">{card.title}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CollaboratePreview() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <div className="text-xs font-semibold text-text-primary">ENG-42 · Tenant export permission guard</div>
          <div className="text-[11px] text-text-muted">In Progress · Due Oct 18</div>
        </div>
        <div className="flex -space-x-1.5">
          <span className="w-6 h-6 rounded-full bg-primary text-white text-[10px] font-semibold flex items-center justify-center border-2 border-surface">
            AM
          </span>
          <span className="w-6 h-6 rounded-full bg-success-tint text-success-text text-[10px] font-semibold flex items-center justify-center border border-success/30">
            RK
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="rounded-xl border border-border bg-surface-muted p-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-text-primary">Ananya Mehta</span>
            <span className="text-text-muted">10:14 AM</span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Updated role check to require <span className="font-medium text-primary-text">audit.export</span> before
            streaming CSV rows. <span className="font-medium text-primary-text">@Rohan</span> ready for review.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-text-primary">Rohan Kulkarni</span>
            <span className="text-text-muted">10:22 AM</span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Verified against Viewer and Auditor roles. Moving card to Review.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-muted">
          <Paperclip className="w-3 h-3 text-text-muted" aria-hidden="true" />
          <span>rbac-matrix-v2.pdf</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-muted">
          <MessageSquare className="w-3 h-3 text-text-muted" aria-hidden="true" />
          <span>2 threaded replies</span>
        </span>
      </div>
    </div>
  );
}

export function DailyTrackerPreview() {
  const states = [
    { label: 'On track', count: 14, tone: 'bg-success-tint text-success-text border-success/20', bar: 'bg-success w-[64%]' },
    { label: 'Blocked / Needs help', count: 2, tone: 'bg-danger-tint text-danger-text border-danger/20', bar: 'bg-danger w-[14%]' },
    { label: 'Not updated yet', count: 3, tone: 'bg-warning-tint text-warning-text border-warning/20', bar: 'bg-warning w-[20%]' },
    { label: 'On leave', count: 1, tone: 'bg-info-tint text-info-text border-info/20', bar: 'bg-info w-[8%]' },
    { label: 'No tasks', count: 2, tone: 'bg-surface-muted text-text-secondary border-border', bar: 'bg-border-strong w-[14%]' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <div className="text-xs font-semibold text-text-primary">Daily Tracker — Team Pulse</div>
          <div className="text-[11px] text-text-muted">22 workspace members · 5 fixed operational states</div>
        </div>
        <span className="text-[11px] font-medium text-text-secondary">Today</span>
      </div>

      <div className="space-y-2.5">
        {states.map((st) => (
          <div key={st.label} className="rounded-xl border border-border bg-surface p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${st.tone}`}>
                {st.label}
              </span>
              <span className="text-xs font-semibold text-text-primary tabular-nums">{st.count}</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
              <div className={`h-full rounded-full ${st.bar}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GovernancePreview() {
  const events = [
    { time: '14:08', actor: 'Owner', action: 'Updated Project Manager role permissions', scope: 'role.edit' },
    { time: '13:52', actor: 'Project Manager', action: 'Moved ENG-39 from In Progress to Review', scope: 'task.move' },
    { time: '13:19', actor: 'Auditor', action: 'Exported monthly workspace audit log', scope: 'audit.export' },
    { time: '12:44', actor: 'Admin', action: 'Enabled TOTP 2FA requirement policy', scope: 'company.manage_security' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
          <span className="text-xs font-semibold text-text-primary">Access & Audit Timeline</span>
        </div>
        <span className="text-[11px] text-text-muted">140 permission keys</span>
      </div>

      <div className="space-y-2">
        {events.map((ev) => (
          <div
            key={ev.time + ev.scope}
            className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-muted px-3 py-2.5"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-medium text-text-primary truncate">{ev.action}</div>
              <div className="text-[11px] text-text-muted">
                {ev.actor} · <span className="font-mono">{ev.scope}</span>
              </div>
            </div>
            <span className="text-[11px] text-text-muted tabular-nums shrink-0">{ev.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportsPreview() {
  const metrics = [
    { label: 'Completed this sprint', value: '34', delta: 'On schedule' },
    { label: 'Avg. cycle time', value: '2.4d', delta: 'To Do to Done' },
    { label: 'Overdue tasks', value: '2', delta: 'Tracked' }
  ];

  const bars = [
    { label: 'To Do', pct: '35%', color: 'bg-status-todo' },
    { label: 'In Progress', pct: '52%', color: 'bg-status-in-progress' },
    { label: 'Review', pct: '28%', color: 'bg-status-review' },
    { label: 'Done', pct: '84%', color: 'bg-status-done' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" aria-hidden="true" />
          <span className="text-xs font-semibold text-text-primary">Delivery & Stage Summary</span>
        </div>
        <span className="px-2 py-0.5 rounded-md border border-border bg-surface-muted text-[11px] font-medium text-text-secondary">
          CSV / XLSX
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border bg-surface-muted p-2.5">
            <div className="text-lg font-semibold text-text-primary tabular-nums">{m.value}</div>
            <div className="text-[11px] font-medium text-text-secondary leading-tight mt-0.5">{m.label}</div>
            <div className="text-[10px] text-text-muted mt-1 inline-flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" aria-hidden="true" />
              {m.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 pt-1">
        {bars.map((b) => (
          <div key={b.label} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-text-secondary">{b.label}</span>
              <span className="text-text-muted tabular-nums">{b.pct}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
              <div className={`h-full rounded-full ${b.color}`} style={{ width: b.pct }} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-success-text font-medium pt-1">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Stage timestamps remain intact even on direct To Do to Done moves.</span>
      </div>
    </div>
  );
}
