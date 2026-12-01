// client/src/components/Landing/BentoGrid.jsx
// 9-tile interactive Bento grid matching Stitch §5 with cursor-tracking spotlight (--mx/--my),
// hover-reactive mini kanban, draggable sticky notes, interactive role toggles, and animated report bars.
import React, { useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { DAILY_TRACKER_STATES } from '../../lib/landingConfig';
import { useInViewOnce } from '../../hooks/useInViewOnce';

const TONE_BADGE = {
  success: 'bg-success-tint text-text-primary',
  danger: 'bg-danger-tint text-text-primary',
  warning: 'bg-warning-tint text-text-primary',
  info: 'bg-info-tint text-text-primary',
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
    { id: 'n1', text: 'Verify tender specs before Friday review.', x: 12, y: 12, rotate: '-rotate-2', bg: 'bg-warning-tint' },
    { id: 'n2', text: 'Confirm VPC peering window with ops.', x: 132, y: 20, rotate: 'rotate-2', bg: 'bg-board-lilac' },
    { id: 'n3', text: 'Draft Q1 capacity allocation.', x: 164, y: 68, rotate: '-rotate-1', bg: 'bg-board-mint' },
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
    const maxX = Math.max(20, rect.width - 140);
    const maxY = Math.max(12, rect.height - 64);
    const nextX = Math.max(8, Math.min(maxX, dragState.origX + (e.clientX - dragState.startX)));
    const nextY = Math.max(8, Math.min(maxY, dragState.origY + (e.clientY - dragState.startY)));
    setNotes((prev) => prev.map((n) => (n.id === dragState.id ? { ...n, x: nextX, y: nextY } : n)));
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative h-36 rounded-xl bg-surface-muted border border-border mb-5 p-3 overflow-hidden select-none"
    >
      {notes.map((note) => (
        <div
          key={note.id}
          onPointerDown={(e) => handlePointerDown(e, note.id)}
          style={{ transform: `translate3d(${note.x}px, ${note.y}px, 0)` }}
          className={`absolute top-0 left-0 w-32 p-2.5 rounded-lg ${note.bg} border border-border ${note.rotate} ${
            reducedMotion ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          } touch-none transition-shadow hover:shadow-xs`}
        >
          <p className="text-[11px] leading-[14px] font-medium text-text-primary">{note.text}</p>
        </div>
      ))}
    </div>
  );
}

export default function BentoGrid({ reducedMotion }) {
  const spotlightRef = useRef(null);
  const reportsRef = useRef(null);
  const reportsVisible = useInViewOnce(reportsRef, { threshold: 0.25 });
  const [toggles, setToggles] = useState({
    editBoards: true,
    exportLogs: true,
    deleteOrg: false,
  });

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
    <section id="bento" className="bg-surface-muted border-y border-border py-16 lg:py-[120px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
              Everything your team needs, <span className="font-light">in one place</span>
            </h2>
            <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
              Focused operational tools designed to work together without switching tabs or spreadsheets.
            </p>
          </div>
          <span className="text-[12px] leading-[16px] font-medium text-text-muted px-2.5 py-1 rounded-full bg-surface border border-border self-start md:self-auto">
            Core workspace modules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {/* Tile 1: Boards (Cursor Spotlight + Hover-shifting Kanban) */}
          <article
            ref={spotlightRef}
            onPointerMove={handleSpotlightMove}
            className="lg:col-span-2 landing-spotlight-tile bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors group"
          >
            <div className="landing-spotlight-glow" aria-hidden="true" />
            <div className="relative z-10 grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-surface-muted border border-border mb-5">
              <div className="space-y-2">
                <div className="text-[11px] leading-[14px] font-medium text-text-muted">Backlog</div>
                <div className="p-2 rounded-lg bg-surface border border-border transition-transform duration-200 group-hover:-translate-y-0.5">
                  <div className="h-1.5 w-8 rounded-full bg-primary mb-1.5" />
                  <div className="text-[11px] leading-[14px] font-medium text-text-primary">Schema spec</div>
                </div>
                <div className="p-2 rounded-lg bg-surface border border-border">
                  <div className="text-[11px] leading-[14px] font-medium text-text-primary">QA sign-off</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-[11px] leading-[14px] font-medium text-text-muted">Active</div>
                <div className="p-2 rounded-lg bg-surface border border-border transition-transform duration-200 group-hover:translate-x-0.5">
                  <div className="h-1.5 w-10 rounded-full bg-warning mb-1.5" />
                  <div className="text-[11px] leading-[14px] font-medium text-text-primary">TLS rotation</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-[11px] leading-[14px] font-medium text-text-muted">Done</div>
                <div className="p-2 rounded-lg bg-surface border border-border transition-transform duration-200 group-hover:-translate-y-0.5">
                  <div className="h-1.5 w-8 rounded-full bg-success mb-1.5" />
                  <div className="text-[11px] leading-[14px] font-medium text-text-primary">RBAC policy</div>
                </div>
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Boards</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Structured kanban workflows tailored to engineering and delivery milestones.
              </p>
            </div>
          </article>

          {/* Tile 2: My Tasks */}
          <article className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-3.5 rounded-xl bg-surface-muted border border-border mb-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary">Assigned to me</span>
                <span className="text-[11px] leading-[14px] font-medium px-2 py-0.5 rounded-full bg-primary-tint text-primary-text tabular-nums">
                  12 open
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface border border-border">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">
                  Approve deployment checklist
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] leading-[14px] font-medium px-2 py-0.5 rounded-full bg-warning-tint text-text-primary shrink-0 tabular-nums">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                  Today
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface border border-border">
                <span className="text-[12px] leading-[16px] font-medium text-text-primary truncate">
                  Review contractor SLA report
                </span>
                <span className="text-[11px] leading-[14px] font-medium px-2 py-0.5 rounded-full bg-surface-muted text-text-muted border border-border shrink-0 tabular-nums">
                  Dec 16
                </span>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">My Tasks</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                A personal queue of assigned deliverables ordered by due date.
              </p>
            </div>
          </article>

          {/* Tile 3: Daily Tracker */}
          <article className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-4 rounded-xl bg-surface-muted border border-border mb-5 flex flex-wrap gap-2">
              {DAILY_TRACKER_STATES.map((st) => (
                <span
                  key={st.key}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] leading-[16px] font-medium ${TONE_BADGE[st.tone]}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[st.tone]}`} aria-hidden="true" />
                  {st.label} <span className="tabular-nums opacity-80">{st.count}</span>
                </span>
              ))}
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Daily Tracker</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Clear daily team status without interrupting deep engineering work.
              </p>
            </div>
          </article>

          {/* Tile 4: Notes (Draggable Sticky Notes) */}
          <article className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <DraggableNotesPreview reducedMotion={reducedMotion} />
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Notes</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Private sticky-note boards for personal scratchpads and meeting prep.
              </p>
            </div>
          </article>

          {/* Tile 5: Roles and permissions (Interactive Toggles) */}
          <article className="lg:col-span-1 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-3 rounded-xl bg-surface-muted border border-border mb-5 space-y-2.5">
              {[
                { key: 'editBoards', label: 'Edit boards' },
                { key: 'exportLogs', label: 'Export logs' },
                { key: 'deleteOrg', label: 'Delete org' },
              ].map((item) => {
                const enabled = toggles[item.key];
                return (
                  <div key={item.key} className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] leading-[14px] font-medium ${enabled ? 'text-text-primary' : 'text-text-muted'}`}>
                      {item.label}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.label}
                      onClick={() => togglePerm(item.key)}
                      className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        enabled ? 'bg-primary justify-end' : 'bg-border-strong justify-start'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full bg-surface" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary truncate">
                Roles and permissions
              </h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1 text-balance">
                Granular capability toggles per role.
              </p>
            </div>
          </article>

          {/* Tile 6: Audit log */}
          <article className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-3.5 rounded-xl bg-surface-muted border border-border mb-5 space-y-2">
              {[
                { text: 'Role updated: A. Kulkarni → Project Manager', time: '10:42' },
                { text: 'Board archived: Phase 1 Civil Works', time: '09:18' },
                { text: '2FA enforced for workspace', time: 'Yesterday' },
                { text: 'Auditor session started', time: 'Dec 10' },
              ].map((row) => (
                <div key={row.text} className="flex items-center justify-between gap-2">
                  <span className="text-[11px] leading-[14px] font-medium text-text-primary truncate">{row.text}</span>
                  <span className="text-[11px] leading-[14px] font-medium text-text-muted tabular-nums shrink-0">{row.time}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Audit log</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Chronological, tamper-evident record of every administrative and task action.
              </p>
            </div>
          </article>

          {/* Tile 7: Notifications */}
          <article className="lg:col-span-1 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-3 rounded-xl bg-surface-muted border border-border mb-5 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-tint text-primary-text flex items-center justify-center">
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-[14px] font-medium text-text-muted">Just now</span>
              </div>
              <div className="p-2 rounded-lg bg-surface border border-border">
                <p className="text-[11px] leading-[14px] font-medium text-text-primary">TF-204 moved to Active</p>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Notifications</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Focused alerts for mentions and blockers.
              </p>
            </div>
          </article>

          {/* Tile 8: Reports */}
          <article
            ref={reportsRef}
            className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors"
          >
            <div className="p-4 rounded-xl bg-surface-muted border border-border mb-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] leading-[14px] font-medium text-text-muted">Weekly completed tasks</span>
                <span className="text-[11px] leading-[14px] font-medium text-text-primary tabular-nums">W48 – W52</span>
              </div>
              <div className="flex items-end gap-3 h-20 pt-2">
                {[
                  { h: 'h-10', cls: 'bg-border' },
                  { h: 'h-12', cls: 'bg-border' },
                  { h: 'h-14', cls: 'bg-primary-tint border border-border' },
                  { h: 'h-16', cls: 'bg-primary' },
                  { h: 'h-20', cls: 'bg-primary' },
                ].map((bar, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm origin-bottom transition-transform duration-500 ${bar.cls} ${bar.h} ${
                      reportsVisible || reducedMotion ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Reports</h3>
              <p className="text-[14px] leading-[22px] text-text-secondary mt-1">
                Delivery velocity and blocker resolution summaries for management reviews.
              </p>
            </div>
          </article>

          {/* Tile 9: Security */}
          <article className="lg:col-span-2 bg-surface border border-border hover:border-border-strong rounded-2xl p-6 landing-shadow-soft flex flex-col justify-between h-full transition-colors">
            <div className="p-3.5 rounded-xl bg-surface-muted border border-border mb-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] leading-[14px] font-medium text-text-muted truncate">2FA Verification</span>
                <div className="flex items-center gap-1 tabular-nums shrink-0" aria-label="Example 6-digit verification code 482910">
                  {['4', '8', '2', '9', '1', '0'].map((digit, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-7 rounded bg-surface border flex items-center justify-center text-[12px] font-medium ${
                        idx === 3 ? 'border-primary text-primary-text' : 'border-border text-text-primary'
                      }`}
                    >
                      {digit}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface border border-border">
                <span className="text-[11px] leading-[14px] font-medium text-text-primary truncate">
                  Active session · Pune Office · Chrome
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] leading-[14px] font-medium text-text-primary shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                  Current
                </span>
              </div>
            </div>
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-text-primary">Security</h3>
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
