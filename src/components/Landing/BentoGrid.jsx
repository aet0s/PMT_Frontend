// client/src/components/Landing/BentoGrid.jsx
// Asymmetric 3-column Bento grid on a crisp dot-grid canvas; each tile has a distinct colour wash,
// >= 12px preview text, hover lift + cursor spotlight, draggable sticky notes, and animated counters/bars.
import React, { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { DAILY_TRACKER_STATES } from '../../lib/landingConfig';
import { useInViewOnce } from '../../hooks/useInViewOnce';

const TONE_BADGE = {
  success: 'bg-success-tint text-success-text',
  danger: 'bg-danger-tint text-danger-text',
  warning: 'bg-warning-tint text-warning-text',
  info: 'bg-info-tint text-info-text',
  neutral: 'bg-surface text-text-muted border border-border',
};

const TONE_DOT = {
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-info',
  neutral: 'bg-border-strong',
};

function DraggableNotesPreview({ reducedMotion }) {
  const containerRef = useRef(null);
  const [notes, setNotes] = useState([
    { id: 'n1', text: 'Verify tender specs before Friday.', x: 10, y: 12, rotate: '-rotate-2', bg: 'bg-warning-tint' },
    { id: 'n2', text: 'Confirm VPC peering with ops.', x: 128, y: 18, rotate: 'rotate-2', bg: 'bg-board-lilac' },
    { id: 'n3', text: 'Draft Q1 capacity plan.', x: 76, y: 74, rotate: '-rotate-1', bg: 'bg-board-mint' },
  ]);
  const [dragState, setDragState] = useState(null);

  const handlePointerDown = (e, id) => {
    if (reducedMotion) return;
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({ id, startX: e.clientX, startY: e.clientY, origX: note.x, origY: note.y });
  };

  const handlePointerMove = (e) => {
    if (!dragState || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(20, rect.width - 136);
    const maxY = Math.max(12, rect.height - 62);
    const nextX = Math.max(8, Math.min(maxX, dragState.origX + (e.clientX - dragState.startX)));
    const nextY = Math.max(8, Math.min(maxY, dragState.origY + (e.clientY - dragState.startY)));
    setNotes((prev) => prev.map((n) => (n.id === dragState.id ? { ...n, x: nextX, y: nextY } : n)));
  };

  const handlePointerUp = () => setDragState(null);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative h-40 rounded-2xl bg-surface/85 border border-warning/25 mb-5 p-3 overflow-hidden select-none"
    >
      {notes.map((note) => (
        <div
          key={note.id}
          onPointerDown={(e) => handlePointerDown(e, note.id)}
          style={{ transform: `translate3d(${note.x}px, ${note.y}px, 0)` }}
          className={`absolute top-0 left-0 w-32 p-2.5 rounded-xl ${note.bg} border border-border ${note.rotate} ${
            reducedMotion ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          } touch-none shadow-xs`}
        >
          <p className="text-[12px] leading-[16px] font-medium text-text-primary">{note.text}</p>
        </div>
      ))}
    </div>
  );
}

export default function BentoGrid({ reducedMotion }) {
  const spotlightRef = useRef(null);
  const trackerRef = useRef(null);
  const reportsRef = useRef(null);
  const trackerVisible = useInViewOnce(trackerRef, { threshold: 0.25 });
  const reportsVisible = useInViewOnce(reportsRef, { threshold: 0.25 });
  const [trackerRatio, setTrackerRatio] = useState(reducedMotion ? 1 : 0);
  const [toggles, setToggles] = useState({
    editBoards: true,
    exportLogs: true,
    deleteOrg: false,
  });

  useEffect(() => {
    if (reducedMotion || !trackerVisible) {
      if (reducedMotion) setTrackerRatio(1);
      return undefined;
    }
    let start = null;
    let raf = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / 500);
      setTrackerRatio(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [trackerVisible, reducedMotion]);

  const handleSpotlightMove = (e) => {
    if (reducedMotion || !spotlightRef.current) return;
    const rect = spotlightRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    spotlightRef.current.style.setProperty('--mx', `${x.toFixed(1)}%`);
    spotlightRef.current.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  const togglePerm = (key) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="bento" className="relative bg-surface py-20 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 landing-dot-grid opacity-65 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint border border-primary/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-primary-text">
                Core Workspace Modules
              </span>
            </div>
            <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px] font-bold text-text-primary text-balance">
              Everything your team needs, <span className="font-light landing-gradient-text">in one place</span>
            </h2>
            <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
              Focused operational tools designed to work together without switching tabs or spreadsheets.
            </p>
          </div>
        </div>

        {/* Asymmetric 3-column desktop grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {/* Tile 1 (2x2): Boards — Blue wash + Cursor Spotlight + Hover-shifting Kanban */}
          <article
            ref={spotlightRef}
            onPointerMove={handleSpotlightMove}
            className="md:col-span-2 lg:col-span-2 lg:row-span-2 landing-spotlight-tile bg-landing-wash-blue border border-primary/20 hover:border-primary/45 rounded-3xl p-6 sm:p-7 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5 group"
          >
            <div className="landing-spotlight-glow" aria-hidden="true" />
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-surface/90 border border-primary/15 mb-6">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-text-secondary">Backlog</span>
                  <span className="text-[12px] font-semibold text-primary-text bg-primary-tint px-2 py-0.5 rounded-full">2</span>
                </div>
                <div className="p-3 rounded-xl bg-surface border border-border transition-transform duration-200 group-hover:-translate-y-1">
                  <div className="h-1.5 w-10 rounded-full bg-primary mb-2" />
                  <div className="text-[13px] font-semibold text-text-primary">Schema spec</div>
                  <div className="text-[12px] text-text-muted mt-1">TF-198</div>
                </div>
                <div className="p-3 rounded-xl bg-surface border border-border">
                  <div className="text-[13px] font-semibold text-text-primary">QA sign-off</div>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-text-secondary">Active</span>
                  <span className="text-[12px] font-semibold text-warning-text bg-warning-tint px-2 py-0.5 rounded-full">1</span>
                </div>
                <div className="p-3 rounded-xl bg-surface border border-warning/30 transition-transform duration-200 group-hover:translate-x-1">
                  <div className="h-1.5 w-12 rounded-full bg-warning mb-2" />
                  <div className="text-[13px] font-semibold text-text-primary">TLS rotation</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[12px] text-text-muted">Dec 14</span>
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-semibold flex items-center justify-center">SP</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-text-secondary">Done</span>
                  <span className="text-[12px] font-semibold text-success-text bg-success-tint px-2 py-0.5 rounded-full">4</span>
                </div>
                <div className="p-3 rounded-xl bg-surface border border-success/30 transition-transform duration-200 group-hover:-translate-y-1">
                  <div className="h-1.5 w-10 rounded-full bg-success mb-2" />
                  <div className="text-[13px] font-semibold text-text-primary">RBAC policy</div>
                  <div className="text-[12px] text-success-text mt-1 font-medium">Verified</div>
                </div>
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-[22px] leading-[30px] font-bold text-text-primary">Boards</h3>
              <p className="text-[15px] leading-[24px] text-text-secondary mt-1.5">
                Structured kanban workflows tailored to engineering and delivery milestones.
              </p>
            </div>
          </article>

          {/* Tile 2 (Tall 1x2): Daily Tracker — Mint wash + Live counters */}
          <article
            ref={trackerRef}
            className="lg:row-span-2 bg-landing-wash-mint border border-success/25 hover:border-success/50 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="space-y-3 mb-6">
              <div className="p-4 rounded-2xl bg-surface/90 border border-success/20 space-y-2.5">
                {DAILY_TRACKER_STATES.map((st) => (
                  <div key={st.key} className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] leading-[16px] font-semibold ${TONE_BADGE[st.tone]}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${TONE_DOT[st.tone]}`} aria-hidden="true" />
                      {st.label}
                    </span>
                    <span className="text-[14px] font-bold tabular-nums text-text-primary">
                      {Math.round(st.count * trackerRatio)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-3.5 rounded-2xl bg-surface/90 border border-success/20 flex items-center justify-between">
                <span className="text-[13px] font-semibold text-text-primary">Team check-in rate</span>
                <span className="text-[13px] font-bold text-success-text tabular-nums">
                  {Math.round(86 * trackerRatio)}%
                </span>
              </div>
            </div>
            <div>
              <h3 className="text-[20px] leading-[28px] font-bold text-text-primary">Daily Tracker</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Clear daily team status without interrupting deep engineering work.
              </p>
            </div>
          </article>

          {/* Tile 3: My Tasks — Indigo wash */}
          <article className="bg-landing-wash-indigo border border-landing-indigo/20 hover:border-landing-indigo/45 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <div className="p-3.5 rounded-2xl bg-surface/90 border border-landing-indigo/15 mb-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] leading-[18px] font-semibold text-text-primary">Assigned to me</span>
                <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-tint text-primary-text tabular-nums">
                  12 open
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface border border-border">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">
                  Approve deployment checklist
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold px-2 py-0.5 rounded-full bg-warning-tint text-warning-text shrink-0">
                  Today
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface border border-border">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">
                  Review contractor SLA report
                </span>
                <span className="text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-full bg-surface-muted text-text-muted border border-border shrink-0 tabular-nums">
                  Dec 16
                </span>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">My Tasks</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                A personal queue of assigned deliverables ordered by due date.
              </p>
            </div>
          </article>

          {/* Tile 4: Notes — Warm Amber wash + Draggable Sticky Notes */}
          <article className="bg-landing-wash-amber border border-warning/25 hover:border-warning/50 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <DraggableNotesPreview reducedMotion={reducedMotion} />
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">Notes</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Private sticky-note boards for personal scratchpads and meeting prep.
              </p>
            </div>
          </article>

          {/* Tile 5: Roles and permissions — Lilac wash + Interactive Toggles */}
          <article className="bg-landing-wash-lilac border border-landing-indigo/20 hover:border-landing-indigo/45 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <div className="p-3.5 rounded-2xl bg-surface/90 border border-border mb-5 space-y-2.5">
              {[
                { key: 'editBoards', label: 'Edit boards' },
                { key: 'exportLogs', label: 'Export logs' },
                { key: 'deleteOrg', label: 'Delete org' },
              ].map((item) => {
                const enabled = toggles[item.key];
                return (
                  <div key={item.key} className="flex items-center justify-between gap-2">
                    <span className={`text-[12px] leading-[16px] font-medium ${enabled ? 'text-text-primary' : 'text-text-muted'}`}>
                      {item.label}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.label}
                      onClick={() => togglePerm(item.key)}
                      className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        enabled ? 'bg-primary justify-end' : 'bg-border-strong justify-start'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-surface" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">
                Roles and permissions
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Granular capability toggles per role.
              </p>
            </div>
          </article>

          {/* Tile 6: Audit log — Slate-blue wash */}
          <article className="bg-landing-wash-slate border border-primary/15 hover:border-primary/40 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <div className="p-3.5 rounded-2xl bg-surface/90 border border-border mb-5 space-y-2">
              {[
                { text: 'Role updated: A. Kulkarni → PM', time: '10:42' },
                { text: 'Board archived: Phase 1 Civil', time: '09:18' },
                { text: '2FA enforced for workspace', time: 'Yesterday' },
              ].map((row) => (
                <div key={row.text} className="flex items-center justify-between gap-2">
                  <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">{row.text}</span>
                  <span className="text-[12px] leading-[16px] text-text-muted tabular-nums shrink-0">{row.time}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">Audit log</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Chronological, tamper-evident record of every administrative and task action.
              </p>
            </div>
          </article>

          {/* Tile 7: Notifications — Sky/Cyan wash */}
          <article className="bg-landing-wash-cyan border border-landing-cyan-bright/25 hover:border-landing-cyan/50 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <div className="p-3.5 rounded-2xl bg-surface/90 border border-border mb-5 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center">
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="text-[12px] leading-[16px] font-medium text-text-muted">Just now</span>
              </div>
              <div className="p-2.5 rounded-xl bg-landing-wash-blue border border-primary/15">
                <p className="text-[12px] leading-[16px] font-semibold text-text-primary">TF-204 moved to Active</p>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">Notifications</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Focused alerts for mentions and blockers.
              </p>
            </div>
          </article>

          {/* Tile 8 (Wide 2x1): Reports — Blue wash + Animated bars */}
          <article
            ref={reportsRef}
            className="md:col-span-2 bg-landing-wash-blue border border-primary/20 hover:border-primary/45 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="p-4 rounded-2xl bg-surface/90 border border-border mb-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] leading-[16px] font-semibold text-text-secondary">Weekly completed tasks</span>
                <span className="text-[12px] leading-[16px] font-semibold text-primary-text tabular-nums">W48 – W52</span>
              </div>
              <div className="flex items-end gap-3 h-24 pt-2">
                {[
                  { h: 'h-10', cls: 'bg-primary-tint border border-primary/20' },
                  { h: 'h-12', cls: 'bg-primary/35' },
                  { h: 'h-16', cls: 'bg-primary/60' },
                  { h: 'h-20', cls: 'bg-primary' },
                  { h: 'h-24', cls: 'bg-landing-indigo' },
                ].map((bar, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-md origin-bottom transition-transform duration-500 ${bar.cls} ${bar.h} ${
                      reportsVisible || reducedMotion ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">Reports</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Delivery velocity and blocker resolution summaries for management reviews.
              </p>
            </div>
          </article>

          {/* Tile 9: Security — Teal/Cyan wash */}
          <article className="bg-landing-wash-cyan border border-landing-cyan/25 hover:border-landing-cyan/50 rounded-3xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-all duration-200 hover:-translate-y-0.5">
            <div className="p-3.5 rounded-2xl bg-surface/90 border border-border mb-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] leading-[16px] font-semibold text-text-secondary truncate">2FA Code</span>
                <div className="flex items-center gap-1 tabular-nums shrink-0" aria-label="Example 6-digit verification code 482910">
                  {['4', '8', '2', '9', '1', '0'].map((digit, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-7 rounded-md bg-surface border flex items-center justify-center text-[12px] font-bold ${
                        idx === 3 ? 'border-primary text-primary-text bg-primary-tint' : 'border-border text-text-primary'
                      }`}
                    >
                      {digit}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-muted border border-border">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">
                  Pune Office · Chrome
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold text-success-text shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                  Current
                </span>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-bold text-text-primary">Security</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Two-factor authentication and active session visibility across all devices.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
