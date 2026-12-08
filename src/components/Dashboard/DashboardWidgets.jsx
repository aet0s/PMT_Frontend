import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Plus,
  CheckCircle2,
  FolderKanban,
  ArrowUpRight
} from 'lucide-react';
import { format } from 'date-fns';
import Avatar from '../ui/Avatar';

/**
 * Circular SVG progress ring (Sample 2)
 */
export function CircularRing({ percent = 0, size = 44, strokeWidth = 4 }) {
  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (safePct / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-border/70"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-primary transition-all duration-500"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-text-primary tabular-nums">{safePct}%</span>
    </div>
  );
}

/**
 * Weekly SVG area/line trend chart ("This Week")
 */
export function WeeklyBarChart({ title = 'This Week', subtitle = 'Mon–Sun activity', data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = useMemo(() => Math.max(4, ...data.map((d) => Number(d.count || 0))), [data]);
  const totalActions = useMemo(() => data.reduce((acc, d) => acc + Number(d.count || 0), 0), [data]);
  const totalCompleted = useMemo(() => data.reduce((acc, d) => acc + Number(d.completed || 0), 0), [data]);
  const peakDay = useMemo(() => {
    if (!data.length) return null;
    return data.reduce((best, cur) => (Number(cur.count || 0) > Number(best.count || 0) ? cur : best), data[0]);
  }, [data]);
  const activeDays = useMemo(() => data.filter((d) => Number(d.count || 0) > 0).length, [data]);
  const avgPerActiveDay = activeDays > 0 ? Math.round(totalActions / activeDays) : 0;

  // Build smooth SVG coordinates inside a 320x120 viewBox
  const chart = useMemo(() => {
    const W = 320;
    const H = 120;
    const padL = 34;
    const padR = 14;
    const padT = 16;
    const padB = 10;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const count = Math.max(1, data.length);

    const points = data.map((d, i) => {
      const val = Number(d.count || 0);
      const x = count === 1 ? padL + plotW / 2 : padL + (i / (count - 1)) * plotW;
      const y = padT + plotH - (val / maxVal) * plotH;
      return { x, y, val, completed: Number(d.completed || 0), day: d.day, date: d.date };
    });

    if (points.length === 0) {
      return { points: [], linePath: '', areaPath: '', W, H, padL, padR, padT, padB, plotH };
    }

    // Smooth cubic bezier path
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      const cx = (prev.x + curr.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    const baseY = padT + plotH;
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${baseY} L ${points[0].x} ${baseY} Z`;

    return { points, linePath, areaPath, W, H, padL, padR, padT, padB, plotH };
  }, [data, maxVal]);

  const yTicks = [maxVal, Math.round(maxVal / 2), 0];
  const hoveredPoint = hoveredIdx !== null ? chart.points[hoveredIdx] : null;

  return (
    <div className="bg-surface border border-border/80 rounded-2xl p-4 shadow-2xs flex flex-col justify-between h-full min-h-0 min-w-0 overflow-hidden">
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div>
          <h3 className="text-sm font-bold text-text-primary tracking-tight">{title}</h3>
          <p className="text-[11px] text-text-muted mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-primary-tint text-primary">
            {totalActions} updates
          </span>
          {totalCompleted > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              {totalCompleted} done
            </span>
          )}
        </div>
      </div>

      {/* Area / Line Trend SVG */}
      <div className="relative flex-1 min-h-[120px] flex flex-col justify-center py-2">
        {hoveredPoint && (
          <div
            className="pointer-events-none absolute top-0 z-20 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-text-primary text-surface text-[11px] font-bold shadow-md whitespace-nowrap"
            style={{
              left: `${Math.min(84, Math.max(18, (hoveredPoint.x / chart.W) * 100))}%`
            }}
          >
            {hoveredPoint.day}: {hoveredPoint.val} updates · {hoveredPoint.completed} done
          </div>
        )}

        <svg
          viewBox={`0 0 ${chart.W} ${chart.H}`}
          className="w-full h-full max-h-[165px] overflow-visible"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id="weeklyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal dashed gridlines & Y labels */}
          {yTicks.map((tickVal, idx) => {
            const y = chart.padT + (idx / 2) * chart.plotH;
            return (
              <g key={tickVal + '-' + idx}>
                <line
                  x1={chart.padL}
                  y1={y}
                  x2={chart.W - chart.padR}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeDasharray="3 3"
                  className="text-text-muted"
                />
                <text
                  x={chart.padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  className="fill-text-muted font-medium"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {chart.areaPath && (
            <path d={chart.areaPath} fill="url(#weeklyAreaGrad)" className="text-primary" />
          )}

          {chart.linePath && (
            <path
              d={chart.linePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary"
            />
          )}

          {chart.points.map((pt, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={pt.date || pt.day}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={chart.padT}
                    x2={pt.x}
                    y2={chart.padT + chart.plotH}
                    stroke="currentColor"
                    strokeOpacity="0.25"
                    strokeDasharray="2 2"
                    className="text-primary"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : pt.val > 0 ? 4.5 : 3}
                  className={isHovered || pt.val > 0 ? 'fill-primary stroke-surface transition-all' : 'fill-surface-muted stroke-border transition-all'}
                  strokeWidth="2"
                />
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-7 pl-7 pr-2 pt-1">
          {data.map((item) => (
            <span
              key={item.date || item.day}
              className="text-center text-[11px] font-semibold text-text-muted"
            >
              {item.day}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Summary Strip */}
      <div className="pt-2.5 border-t border-border/60 grid grid-cols-3 gap-2 text-center shrink-0">
        <div className="rounded-xl bg-surface-muted/50 py-1.5 px-2">
          <span className="text-[10px] text-text-muted block">Peak Day</span>
          <span className="text-xs font-extrabold text-text-primary tabular-nums">
            {peakDay && Number(peakDay.count || 0) > 0 ? `${peakDay.day} · ${peakDay.count}` : '—'}
          </span>
        </div>
        <div className="rounded-xl bg-surface-muted/50 py-1.5 px-2">
          <span className="text-[10px] text-text-muted block">Active Avg</span>
          <span className="text-xs font-extrabold text-primary tabular-nums">
            {avgPerActiveDay} / day
          </span>
        </div>
        <div className="rounded-xl bg-surface-muted/50 py-1.5 px-2">
          <span className="text-[10px] text-text-muted block">Completed</span>
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {totalCompleted} done
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Combined Top Boards Bento Grid (Sample 1 layout + Sample 2 circular % rings)
 */
export function TopBoardsBento({
  boards = [],
  canCreateBoard = false,
  onCreateBoard,
  isManagement = false
}) {
  const showCreate = Boolean(canCreateBoard && onCreateBoard);
  const displayBoards = boards.slice(0, showCreate ? 3 : 4);
  const totalSlots = displayBoards.length + (showCreate ? 1 : 0);
  const gridColsClass =
    totalSlots <= 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : totalSlots === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="space-y-3 shrink-0">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-text-primary tracking-tight">
            {isManagement ? 'Active Boards' : 'Your Top Boards'}
          </h2>
          <p className="text-xs text-text-muted">
            {isManagement
              ? 'Boards sorted by task volume and delivery progress'
              : 'Ranked by most tasks assigned to you in this workspace'}
          </p>
        </div>
      </div>

      {displayBoards.length === 0 && !showCreate ? (
            <div className="bg-surface border border-dashed border-border rounded-2xl p-6 text-center">
              <FolderKanban className="w-7 h-7 text-text-muted mx-auto mb-1.5 opacity-50" />
              <p className="text-xs font-semibold text-text-secondary">No assigned boards yet</p>
              <p className="text-[11px] text-text-muted mt-0.5">Boards with tasks assigned to you will appear here.</p>
            </div>
          ) : (
            <div className={`grid ${gridColsClass} gap-3.5`}>
              {displayBoards.map((b, idx) => {
                const isHero = idx === 0;
                const linkTo = `/w/${b.workspace_id}/p/${b.id}/board`;

                return (
                  <Link
                    key={b.id}
                    to={linkTo}
                    className="group relative overflow-hidden bg-surface border border-border/80 hover:border-primary/40 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between min-h-[132px]"
                  >
                    {isHero && (
                      <div className="pointer-events-none absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 group-hover:bg-primary/15 transition-colors" />
                    )}

                    <div className="relative z-10 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted block truncate">
                          {b.workspace_name}
                        </span>
                        <h3 className="text-[15px] font-extrabold text-text-primary group-hover:text-primary transition-colors truncate mt-0.5">
                          {b.name}
                        </h3>
                      </div>
                      <CircularRing percent={b.completion_pct} size={42} strokeWidth={4} />
                    </div>

                    <div className="relative z-10 space-y-2.5 pt-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary font-medium truncate">
                          {isManagement ? `${b.completed_cards} of ${b.total_cards} done` : `${b.my_assigned} assigned`}
                        </span>
                        {b.my_overdue > 0 && !isManagement && (
                          <span className="text-[11px] font-bold text-rose-500 shrink-0">{b.my_overdue} overdue</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-border/50">
                        <div className="flex items-center -space-x-1.5">
                          {(b.members || []).slice(0, 3).map((m) => (
                            <Avatar
                              key={m.id}
                              name={m.name}
                              src={m.avatar_url}
                              size="xs"
                              className="ring-2 ring-surface"
                            />
                          ))}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </Link>
                );
              })}

              {showCreate && (
                <button
                  type="button"
                  onClick={onCreateBoard}
                  className="group bg-surface-muted/40 hover:bg-primary-tint/40 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl p-4 min-h-[132px] flex flex-col items-center justify-center gap-2 text-text-secondary hover:text-primary transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-surface border border-border group-hover:border-primary/40 flex items-center justify-center shadow-2xs">
                    <Plus className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold">Create Board</span>
                </button>
              )}
            </div>
          )}
    </section>
  );
}

/**
 * Horizontal Recent Activities Strip (Sample 1)
 */
export function RecentActivitiesStrip({ activities = [], onOpenActivity }) {
  if (!activities || activities.length === 0) return null;

  const accentColors = ['bg-primary', 'bg-amber-400', 'bg-sky-400'];

  return (
    <section className="space-y-2 shrink-0">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-text-muted">Recent Activities</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {activities.slice(0, 3).map((act, idx) => (
          <button
            key={act.id}
            type="button"
            onClick={() => onOpenActivity?.(act)}
            className="text-left bg-surface border border-border/80 hover:border-primary/40 rounded-xl p-2.5 shadow-2xs transition-all flex items-start gap-2.5 cursor-pointer group"
          >
            <span className={`w-1 h-7 rounded-full shrink-0 mt-0.5 ${accentColors[idx % accentColors.length]}`} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-text-primary truncate group-hover:text-primary transition-colors">
                {act.actor_name}
              </p>
              <p className="text-[11px] text-text-secondary truncate mt-0.5">{act.description}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

/**
 * Right Personal Progress Rail (Sample 1 Cobalt Card + Sample 2 Profile & Mini Calendar)
 */
export function PersonalProgressRail({
  user,
  roleContext,
  personal,
  workspaceId
}) {
  const stats = personal?.stats || {};
  const completed = Number(stats.completed || 0);
  const total = Number(stats.total_assigned || 0);
  const remaining = Math.max(0, total - completed);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const completedRecent = personal?.completed_recent || [];

  return (
    <aside className="h-full flex flex-col gap-3 min-h-0">
      {/* 1. User Profile Card (Sample 2) */}
      <div className="bg-surface border border-border/80 rounded-2xl p-4 shadow-2xs text-center space-y-3 shrink-0">
        <div className="flex flex-col items-center">
          <Avatar
            name={user?.name}
            src={user?.avatar_url || user?.avatar}
            user={user}
            size="md"
            className="ring-4 ring-primary/10"
          />
          <h3 className="text-sm font-extrabold text-text-primary mt-2">{user?.name}</h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-tint text-primary">
              {roleContext?.role_name || 'Team Member'}
            </span>
            {roleContext?.is_tester && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                QA
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-border/60">
          <div>
            <span className="text-[11px] text-text-muted block">In Progress</span>
            <span className="text-sm font-extrabold text-text-primary tabular-nums">{stats.in_progress || 0}</span>
          </div>
          <div>
            <span className="text-[11px] text-text-muted block">Completed</span>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{completed}</span>
          </div>
          <div>
            <span className="text-[11px] text-text-muted block">Overdue</span>
            <span className={`text-sm font-extrabold tabular-nums ${(stats.overdue || 0) > 0 ? 'text-rose-500' : 'text-text-primary'}`}>
              {stats.overdue || 0}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Cobalt Hero Progress Card (Sample 1) */}
      <div className="space-y-2.5 shrink-0">
        <Link
          to={`/w/${workspaceId}/my-tasks`}
          className="block bg-primary hover:bg-primary-hover text-white rounded-2xl p-4 shadow-md transition-all group"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black tabular-nums">{completed}</span>
                <span className="text-sm font-semibold text-white/75">/ {total}</span>
              </div>
              <p className="text-xs font-medium text-white/85 mt-0.5">
                My Tasks Done · {remaining === 0 ? 'All caught up' : `${remaining} ${remaining === 1 ? 'task' : 'tasks'} remaining`}
              </p>
            </div>
            <div className="w-9 h-12 rounded-xl bg-white text-primary flex items-center justify-center shadow-xs group-hover:translate-x-0.5 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </Link>

        {/* 3 list-stage sub-cards: To Do, In Progress, In Review */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-surface border border-border/80 rounded-2xl p-2.5 shadow-2xs">
            <span className="text-sm font-extrabold text-text-primary tabular-nums block">
              {stats.todo_count ?? 0}
            </span>
            <span className="text-[11px] text-text-muted">To Do</span>
          </div>
          <div className="bg-surface border border-border/80 rounded-2xl p-2.5 shadow-2xs">
            <span className="text-sm font-extrabold text-primary tabular-nums block">
              {stats.in_progress_count ?? 0}
            </span>
            <span className="text-[11px] text-text-muted">In Progress</span>
          </div>
          <div className="bg-surface border border-border/80 rounded-2xl p-2.5 shadow-2xs">
            <span className="text-sm font-extrabold text-text-primary tabular-nums block">
              {roleContext?.is_tester ? (stats.awaiting_verification ?? stats.review_count ?? 0) : (stats.review_count ?? stats.in_review ?? 0)}
            </span>
            <span className="text-[11px] text-text-muted">
              {roleContext?.is_tester ? 'QA Review' : 'In Review'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Recently Completed (fills remaining rail height cleanly) */}
      <div className="bg-surface border border-border/80 rounded-2xl p-4 shadow-2xs flex flex-col flex-1 min-h-0 min-w-0 overflow-hidden space-y-2.5">
        <div className="flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-text-primary tracking-tight">Completed Tasks</h3>
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>

        {completedRecent.length === 0 ? (
          <p className="text-xs text-text-muted py-2">No completed tasks yet.</p>
        ) : (
          <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto [overflow-x:clip] pr-1">
            {completedRecent.map((item) => (
              <Link
                key={item.id}
                to={`/w/${item.workspace_id}/p/${item.board_id}/board?card=${item.id}`}
                className="flex items-center justify-between gap-2.5 px-2 py-1.5 rounded-xl hover:bg-surface-muted transition-colors group min-w-0"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-primary-tint text-primary flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-text-primary truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-text-muted truncate">{item.board_name}</p>
                  </div>
                </div>
                <span className="text-[10px] font-medium text-text-muted shrink-0">
                  {item.completed_at ? format(new Date(item.completed_at), 'dd/MM/yy') : 'Done'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
