// client/src/components/Landing/BentoGrid.jsx
import React, { useRef, useState } from 'react';
import {
  Kanban,
  CheckSquare,
  Activity,
  StickyNote,
  Shield,
  History,
  Bell,
  BarChart2,
  Lock
} from 'lucide-react';

function BentoTile({ title, subtitle, icon: Icon, className = '', children }) {
  const tileRef = useRef(null);
  const rafPending = useRef(false);

  const handlePointerMove = (e) => {
    if (rafPending.current || !tileRef.current) return;
    const { clientX, clientY } = e;
    rafPending.current = true;
    requestAnimationFrame(() => {
      rafPending.current = false;
      if (!tileRef.current) return;
      const rect = tileRef.current.getBoundingClientRect();
      tileRef.current.style.setProperty('--mx', `${clientX - rect.left}px`);
      tileRef.current.style.setProperty('--my', `${clientY - rect.top}px`);
    });
  };

  return (
    <div
      ref={tileRef}
      tabIndex={0}
      onPointerMove={handlePointerMove}
      className={`landing-bento-spotlight group rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-all duration-200 hover:border-border-strong hover:-translate-y-0.5 focus:outline-none focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:-translate-y-0.5 flex flex-col justify-between gap-4 overflow-hidden ${className}`}
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-text-primary">{title}</h3>
          <p className="text-xs text-text-secondary mt-1 leading-relaxed">{subtitle}</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-surface-muted border border-border flex items-center justify-center text-text-secondary group-hover:text-primary group-focus-within:text-primary transition-colors shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function DraggableNotesMicro({ reducedMotion }) {
  const boardRef = useRef(null);
  const [notes, setNotes] = useState([
    { id: 'n1', text: 'Verify Q3 handover', x: 8, y: 10, tone: 'bg-warning-tint border-warning/30 text-warning-text' },
    { id: 'n2', text: 'Confirm guest roles', x: 112, y: 26, tone: 'bg-primary-tint border-primary/20 text-primary-text' },
    { id: 'n3', text: 'Export sprint CSV', x: 24, y: 74, tone: 'bg-success-tint border-success/25 text-success-text' }
  ]);
  const dragState = useRef(null);

  const onPointerDown = (e, id) => {
    e.stopPropagation();
    const note = notes.find((n) => n.id === id);
    if (!note || !boardRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragState.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: note.x,
      origY: note.y
    };
  };

  const onPointerMove = (e) => {
    if (!dragState.current || !boardRef.current) return;
    const { id, startX, startY, origX, origY } = dragState.current;
    const bounds = boardRef.current.getBoundingClientRect();
    const nextX = Math.max(4, Math.min(bounds.width - 124, origX + (e.clientX - startX)));
    const nextY = Math.max(4, Math.min(bounds.height - 42, origY + (e.clientY - startY)));
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, x: nextX, y: nextY } : n)));
  };

  const onPointerUp = () => {
    dragState.current = null;
  };

  return (
    <div
      ref={boardRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className="relative h-32 rounded-xl border border-border bg-surface-muted overflow-hidden select-none"
    >
      {notes.map((n) => (
        <div
          key={n.id}
          onPointerDown={(e) => onPointerDown(e, n.id)}
          style={{
            transform: `translate3d(${n.x}px, ${n.y}px, 0)`,
            transition: reducedMotion ? 'none' : 'box-shadow 150ms ease'
          }}
          className={`absolute top-0 left-0 w-28 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium shadow-2xs cursor-grab active:cursor-grabbing ${n.tone}`}
        >
          {n.text}
        </div>
      ))}
    </div>
  );
}

export default function BentoGrid({ reducedMotion = false }) {
  const [roleToggles, setRoleToggles] = useState([true, true, false]);

  return (
    <section
      id="features"
      aria-labelledby="bento-heading"
      className="bg-surface-muted py-24 lg:py-32 border-b border-border"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-primary">
            Capabilities
          </p>
          <h2
            id="bento-heading"
            className="mt-2 font-semibold text-text-primary tracking-[-0.025em] leading-[1.12]"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
          >
            Every operational view in one system
          </h2>
          <p className="mt-3 text-base text-text-secondary leading-relaxed">
            Purpose-built modules for execution, daily tracking, governance, and reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* 1. Boards (2x1) */}
          <BentoTile
            title="Boards"
            subtitle="Kanban columns with real-time card movement and stage timestamps."
            icon={Kanban}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { col: 'To Do', dot: 'bg-status-todo', card: 'API schema check' },
                { col: 'In Progress', dot: 'bg-status-in-progress', card: 'Audit log export' },
                { col: 'Done', dot: 'bg-status-done', card: '2FA enrollment' }
              ].map((c, idx) => (
                <div key={c.col} className="rounded-xl border border-border bg-surface-muted p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-text-secondary">
                    <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} aria-hidden="true" />
                    {c.col}
                  </div>
                  <div
                    className={`rounded-lg border border-border bg-surface p-2 text-[11px] font-medium text-text-primary shadow-2xs transition-transform duration-300 ${
                      idx === 1 && !reducedMotion
                        ? 'group-hover:translate-x-1.5 group-focus-within:translate-x-1.5'
                        : ''
                    }`}
                  >
                    {c.card}
                  </div>
                </div>
              ))}
            </div>
          </BentoTile>

          {/* 2. My Tasks */}
          <BentoTile
            title="My Tasks"
            subtitle="Cross-board personal queue with due indicators."
            icon={CheckSquare}
            className="lg:col-span-3"
          >
            <div className="space-y-2">
              {[
                { name: 'Review vendor SLA', due: 'Today', tone: 'bg-warning-tint text-warning-text' },
                { name: 'Sign off sprint 14', due: 'Tomorrow', tone: 'bg-primary-tint text-primary-text' }
              ].map((t) => (
                <div key={t.name} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-muted px-2.5 py-2">
                  <span className="text-xs font-medium text-text-primary truncate">{t.name}</span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${t.tone}`}>
                    {t.due}
                  </span>
                </div>
              ))}
            </div>
          </BentoTile>

          {/* 3. Daily Tracker */}
          <BentoTile
            title="Daily Tracker"
            subtitle="Five fixed states for daily team visibility."
            icon={Activity}
            className="lg:col-span-3"
          >
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'On track · 14', cls: 'bg-success-tint text-success-text' },
                { label: 'Blocked · 2', cls: 'bg-danger-tint text-danger-text' },
                { label: 'Not updated · 3', cls: 'bg-warning-tint text-warning-text' },
                { label: 'On leave · 1', cls: 'bg-info-tint text-info-text' },
                { label: 'No tasks · 2', cls: 'bg-surface-muted text-text-secondary border border-border' }
              ].map((chip) => (
                <span key={chip.label} className={`text-[11px] font-semibold px-2 py-1 rounded-md ${chip.cls}`}>
                  {chip.label}
                </span>
              ))}
            </div>
          </BentoTile>

          {/* 4. Notes (Interactive drag inside tile) */}
          <BentoTile
            title="Notes"
            subtitle="Workspace sticky notes — drag notes inside the board."
            icon={StickyNote}
            className="lg:col-span-4"
          >
            <DraggableNotesMicro reducedMotion={reducedMotion} />
          </BentoTile>

          {/* 5. Roles & Permissions */}
          <BentoTile
            title="Roles & Permissions"
            subtitle="Granular permission toggles across 8 system and custom roles."
            icon={Shield}
            className="lg:col-span-4"
          >
            <div className="space-y-2">
              {['task.create', 'task.move', 'audit.export'].map((perm, idx) => {
                const on = roleToggles[idx];
                return (
                  <button
                    key={perm}
                    type="button"
                    onClick={() =>
                      setRoleToggles((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                    }
                    aria-pressed={on}
                    className="w-full flex items-center justify-between rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs cursor-pointer hover:border-border-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
                  >
                    <span className="font-mono text-text-primary">{perm}</span>
                    <span
                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${
                        on ? 'bg-primary justify-end' : 'bg-border-strong justify-start'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-surface shadow-2xs" />
                    </span>
                  </button>
                );
              })}
            </div>
          </BentoTile>

          {/* 6. Audit Log */}
          <BentoTile
            title="Audit Log"
            subtitle="Chronological trace of workspace and card events."
            icon={History}
            className="lg:col-span-4"
          >
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-text-secondary truncate">
                14:08 · role.edit · Project Manager
              </div>
              <div className="rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-text-secondary truncate">
                13:52 · task.move · ENG-39 -&gt; Review
              </div>
              <div className="rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-text-secondary truncate">
                13:19 · auth.2fa_verified · Owner
              </div>
            </div>
          </BentoTile>

          {/* 7. Notifications */}
          <BentoTile
            title="Notifications"
            subtitle="In-app alerts, sound cues, and Web Push delivery."
            icon={Bell}
            className="lg:col-span-4"
          >
            <div className="rounded-xl border border-border bg-surface-muted p-3 flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-text-primary">Card moved to Review</div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  ENG-39 assigned to you · Socket synced
                </div>
              </div>
            </div>
          </BentoTile>

          {/* 8. Reports */}
          <BentoTile
            title="Reports"
            subtitle="Stage turnaround, completion trends, and exports."
            icon={BarChart2}
            className="lg:col-span-4"
          >
            <div className="flex items-end gap-2 h-20 pt-2 px-1">
              {[38, 62, 48, 76, 90].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      i === 4 ? 'bg-primary' : 'bg-border-strong group-hover:bg-primary/50'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                </div>
              ))}
            </div>
          </BentoTile>

          {/* 9. Security */}
          <BentoTile
            title="Security"
            subtitle="TOTP two-factor sign-in and active session control."
            icon={Lock}
            className="lg:col-span-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs">
                <span className="text-text-secondary">2FA Code</span>
                <span className="font-mono font-semibold tracking-widest text-text-primary">482 910</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-text-muted px-1">
                <span>Chrome · Windows (Current)</span>
                <span className="text-success-text font-medium">Verified</span>
              </div>
            </div>
          </BentoTile>
        </div>
      </div>
    </section>
  );
}
