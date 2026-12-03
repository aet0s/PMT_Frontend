// client/src/components/Landing/EverydayToolsBento.jsx
// Section 4: Everyday Tools 12-column Bento Mosaic (6+6 / 4+4+4).
// Uses crisp, interactive vector & live-UI micro-illustrations instead of repeating screenshots from Section 3.
// Owns ONLY features not in the 5-stage tour: My Tasks, Sticky Notes, Notifications/Push,
// Upcoming Due Dates Calendar, and Multi-Workspace & Member Avatars.

import React, { useRef, useState } from 'react';
import { Bell, CalendarDays, Check, CheckSquare, Layers, StickyNote } from 'lucide-react';
import { EVERYDAY_TOOLS } from '../../lib/landingDataV3';

const TOOL_ICONS = {
  'my-tasks': CheckSquare,
  notes: StickyNote,
  notifications: Bell,
  calendar: CalendarDays,
  workspaces: Layers,
};

function MyTasksVectorPreview({ reducedMotion }) {
  const [doneIds, setDoneIds] = useState([3]);
  const tasks = [
    { id: 1, title: 'Finalize zero-downtime DB cutover', board: 'API Migration', due: 'Today', tone: 'bg-warning-tint text-warning-text' },
    { id: 2, title: 'Audit OAuth token rotation & expiry', board: 'Website Revamp', due: 'Tomorrow', tone: 'bg-primary-tint text-primary-text' },
    { id: 3, title: 'Publish release readiness checklist', board: 'Mobile Release', due: 'Done', tone: 'bg-success-tint text-success-text' },
  ];

  const toggle = (id) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-3.5 space-y-2.5">
      {tasks.map((t) => {
        const isDone = doneIds.includes(t.id);
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => toggle(t.id)}
            className={`w-full text-left rounded-xl border border-border/80 px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer ${
              reducedMotion ? '' : 'transition-colors duration-150 hover:bg-surface-muted'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 ${
                  isDone ? 'bg-primary border-primary text-white' : 'border-border-strong bg-surface'
                }`}
              >
                {isDone && <Check className="w-3 h-3" aria-hidden="true" />}
              </span>
              <div className="min-w-0">
                <p className={`text-[13px] font-semibold truncate ${isDone ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                  {t.title}
                </p>
                <p className="text-[11px] text-text-muted">{t.board}</p>
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${t.tone}`}>
              {t.due}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function DraggableNotesInteractive({ reducedMotion }) {
  const [notes, setNotes] = useState([
    { id: 1, title: 'UAT Sign-off', text: 'Confirm client review by 4 PM', x: 12, y: 14, tone: 'bg-warning-tint border-warning/30 text-warning-text' },
    { id: 2, title: 'Release Notes', text: 'Share Q4 changelog with PMO', x: 185, y: 26, tone: 'bg-primary-tint border-primary/25 text-primary-text' },
    { id: 3, title: 'Compliance', text: 'Export monthly audit snapshot', x: 52, y: 102, tone: 'bg-success-tint border-success/25 text-success-text' },
  ]);
  const dragRef = useRef(null);

  const onPointerDown = (e, id) => {
    if (reducedMotion) return;
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id, startX: e.clientX - note.x, startY: e.clientY - note.y };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const { id, startX, startY } = dragRef.current;
    const nx = Math.max(4, Math.min(240, e.clientX - startX));
    const ny = Math.max(4, Math.min(118, e.clientY - startY));
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, x: nx, y: ny } : n)));
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      className="relative h-[196px] rounded-2xl bg-surface border border-border overflow-hidden select-none landing-dot-grid"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-label="Interactive sticky notes preview"
    >
      {notes.map((n) => (
        <div
          key={n.id}
          onPointerDown={(e) => onPointerDown(e, n.id)}
          style={{ transform: `translate3d(${n.x}px, ${n.y}px, 0)` }}
          className={`absolute top-0 left-0 w-[180px] p-2.5 rounded-xl border shadow-xs ${
            reducedMotion ? '' : 'cursor-grab active:cursor-grabbing'
          } ${n.tone}`}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.06em]">{n.title}</p>
          <p className="text-[12px] font-medium mt-0.5 leading-snug">{n.text}</p>
        </div>
      ))}
    </div>
  );
}

function NotificationsVectorPreview() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-3.5 space-y-2.5">
      <div className="rounded-xl bg-primary-tint/70 border border-primary/20 p-2.5 flex items-start gap-2.5">
        <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
        <div>
          <p className="text-[12px] font-semibold text-text-primary">Meera mentioned you in API Migration</p>
          <p className="text-[11px] text-text-secondary mt-0.5">“@Ananya ready for cutover sign-off”</p>
        </div>
      </div>
      <div className="rounded-xl bg-surface-muted border border-border p-2.5 flex items-start gap-2.5">
        <span className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
        <div>
          <p className="text-[12px] font-semibold text-text-primary">Daily Tracker reminder</p>
          <p className="text-[11px] text-text-secondary mt-0.5">4 teammates updated status today</p>
        </div>
      </div>
    </div>
  );
}

function CalendarVectorPreview() {
  const days = [
    { d: 'M', n: '01', active: false },
    { d: 'T', n: '02', active: true },
    { d: 'W', n: '03', active: false },
    { d: 'T', n: '04', due: true },
    { d: 'F', n: '05', active: false },
  ];
  return (
    <div className="rounded-2xl border border-border bg-surface p-3.5 space-y-3">
      <div className="grid grid-cols-5 gap-1.5">
        {days.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-xl py-2 text-center border ${
              item.active
                ? 'bg-primary text-white border-primary'
                : item.due
                ? 'bg-warning-tint text-warning-text border-warning/30'
                : 'bg-surface-muted text-text-primary border-border'
            }`}
          >
            <p className="text-[11px] font-semibold opacity-80">{item.d}</p>
            <p className="text-[13px] font-bold mt-0.5">{item.n}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-surface-muted border border-border px-3 py-2 flex items-center justify-between text-[12px]">
        <span className="font-semibold text-text-primary">Q4 Security Review</span>
        <span className="text-primary-text font-semibold">Dec 04</span>
      </div>
    </div>
  );
}

function WorkspacesVectorPreview() {
  const workspaces = [
    { code: 'PE', name: 'Product Engineering', count: '14 members', tone: 'bg-primary text-white' },
    { code: 'CD', name: 'Client Delivery', count: '9 members', tone: 'bg-indigo-600 text-white' },
    { code: 'OP', name: 'Operations & PMO', count: '6 members', tone: 'bg-blue-600 text-white' },
  ];
  return (
    <div className="rounded-2xl border border-border bg-surface p-3.5 space-y-2">
      {workspaces.map((ws) => (
        <div key={ws.code} className="rounded-xl border border-border/80 px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`w-7 h-7 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 ${ws.tone}`}>
              {ws.code}
            </span>
            <span className="text-[13px] font-semibold text-text-primary truncate">{ws.name}</span>
          </div>
          <span className="text-[11px] text-text-muted shrink-0">{ws.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function EverydayToolsBento({ reducedMotion }) {
  const [spotlight, setSpotlight] = useState({ id: null, x: '50%', y: '50%' });

  const handleMouseMove = (e, id) => {
    if (reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      id,
      x: `${Math.round(e.clientX - r.left)}px`,
      y: `${Math.round(e.clientY - r.top)}px`,
    });
  };

  const renderPreview = (id) => {
    if (id === 'my-tasks') return <MyTasksVectorPreview reducedMotion={reducedMotion} />;
    if (id === 'notes') return <DraggableNotesInteractive reducedMotion={reducedMotion} />;
    if (id === 'notifications') return <NotificationsVectorPreview />;
    if (id === 'calendar') return <CalendarVectorPreview />;
    return <WorkspacesVectorPreview />;
  };

  return (
    <section
      id="tools"
      className="relative z-10 py-10 lg:py-14"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-8">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-2">
            Everyday tools
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[48px] lg:text-[54px] font-extrabold text-text-primary text-balance">
            Focused utilities for <span className="font-light landing-gradient-text">daily execution.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          {EVERYDAY_TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.id] || CheckSquare;
            const isSpotlight = spotlight.id === tool.id;
            return (
              <article
                key={tool.id}
                tabIndex={0}
                onMouseMove={(e) => handleMouseMove(e, tool.id)}
                onMouseLeave={() => setSpotlight({ id: null, x: '50%', y: '50%' })}
                style={
                  isSpotlight && !reducedMotion
                    ? { '--mx': spotlight.x, '--my': spotlight.y }
                    : undefined
                }
                className={`group landing-spotlight-tile rounded-[28px] border border-border/90 p-5 lg:p-6 landing-shadow-v3 flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${tool.tint} ${tool.gridClass}`}
              >
                {isSpotlight && !reducedMotion && (
                  <div className="landing-spotlight-glow opacity-100" aria-hidden="true" />
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <span className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-primary">
                      <Icon className={`w-4.5 h-4.5 ${tool.id === 'notifications' && !reducedMotion ? 'group-hover:animate-bounce' : ''}`} aria-hidden="true" />
                    </span>
                    {tool.id === 'notifications' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border text-[11px] font-semibold text-primary-text">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Web Push + In-App
                      </span>
                    )}
                  </div>

                  <h3 className="text-[24px] lg:text-[28px] leading-[1.12] tracking-[-0.025em] font-bold text-text-primary">
                    {tool.title}
                  </h3>
                  <p className="text-[15px] leading-[22px] text-text-secondary mt-1.5">
                    {tool.sentence}
                  </p>
                </div>

                <div className="relative z-10 mt-auto">
                  {renderPreview(tool.id)}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
