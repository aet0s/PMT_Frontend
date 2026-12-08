import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar as CalendarIcon,
  FolderKanban,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths
} from 'date-fns';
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
 * Weekly vertical gradient bar chart (Sample 2: "This Week")
 */
export function WeeklyBarChart({ title = 'This Week', subtitle = 'Mon–Sun activity', data = [] }) {
  const maxVal = useMemo(() => Math.max(4, ...data.map((d) => Number(d.count || 0))), [data]);
  const totalActions = useMemo(() => data.reduce((acc, d) => acc + Number(d.count || 0), 0), [data]);
  const totalCompleted = useMemo(() => data.reduce((acc, d) => acc + Number(d.completed || 0), 0), [data]);

  return (
    <div className="bg-surface border border-border/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-text-primary tracking-tight">{title}</h3>
          <p className="text-[11px] text-text-muted mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold">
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

      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-36 pt-2">
        {data.map((item) => {
          const val = Number(item.count || 0);
          const pct = Math.max(val > 0 ? 14 : 6, Math.round((val / maxVal) * 100));
          return (
            <div key={item.date || item.day} className="flex flex-col items-center gap-2 h-full justify-end group">
              <div className="w-full flex-1 flex items-end justify-center relative">
                <div
                  title={`${item.day}: ${val} updates, ${item.completed || 0} completed`}
                  style={{ height: `${pct}%` }}
                  className={`w-full max-w-[26px] rounded-t-lg rounded-b-md transition-all duration-300 ${
                    val > 0
                      ? 'bg-gradient-to-t from-primary to-sky-400 shadow-xs group-hover:brightness-110'
                      : 'bg-surface-muted border border-border/50'
                  }`}
                />
              </div>
              <span className="text-[11px] font-semibold text-text-muted group-hover:text-text-primary transition-colors">
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive Mini Calendar Card (Sample 2)
 */
export function MiniCalendarCard({ dueDates = [], onOpenCard }) {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date());

  const dueMap = useMemo(() => {
    const map = new Map();
    for (const d of dueDates) {
      map.set(d.date, d);
    }
    return map;
  }, [dueDates]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [currentMonth]);

  const selectedKey = format(selectedDay, 'yyyy-MM-dd');
  const selectedDue = dueMap.get(selectedKey);
  const today = new Date();

  return (
    <div className="bg-surface border border-border/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
          className="p-1.5 rounded-lg hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-text-primary tracking-tight">
          {format(currentMonth, 'MMMM yyyy')}
        </span>
        <button
          type="button"
          onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
          className="p-1.5 rounded-lg hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd) => (
          <span key={wd} className="text-[9px] font-bold text-text-muted tracking-wider py-1">
            {wd}
          </span>
        ))}
        {calendarDays.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, selectedDay);
          const dueInfo = dueMap.get(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`relative h-8 rounded-lg text-[11px] font-semibold flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isToday
                  ? 'bg-primary text-white font-bold shadow-xs'
                  : isSelected
                    ? 'bg-primary-tint text-primary font-bold'
                    : inMonth
                      ? 'text-text-primary hover:bg-surface-muted'
                      : 'text-text-muted/40 hover:bg-surface-muted/40'
              }`}
            >
              <span>{format(day, 'd')}</span>
              {dueInfo && (
                <span
                  className={`w-1 h-1 rounded-full mt-0.5 ${
                    isToday
                      ? 'bg-white'
                      : dueInfo.overdue_count > 0
                        ? 'bg-rose-500'
                        : 'bg-primary'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {selectedDue && selectedDue.tasks?.length > 0 && (
        <div className="pt-2.5 border-t border-border/60 space-y-1.5">
          <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
            Due {format(selectedDay, 'MMM d')} ({selectedDue.tasks.length})
          </p>
          <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
            {selectedDue.tasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onOpenCard?.(t)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-surface-muted/60 hover:bg-surface-muted text-xs font-medium text-text-primary flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <span className="truncate">{t.title}</span>
                <span className={`text-[10px] font-semibold shrink-0 ${t.is_overdue ? 'text-rose-500' : 'text-text-muted'}`}>
                  {t.board_name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Combined Top Boards Bento Grid (Sample 1 layout + Sample 2 circular % rings)
 */
export function TopBoardsBento({
  boards = [],
  scope = 'all_workspaces',
  onToggleScope,
  canCreateBoard = false,
  onCreateBoard,
  isManagement = false
}) {
  const displayBoards = boards.slice(0, canCreateBoard ? 4 : 5);

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-extrabold text-text-primary tracking-tight">
            {isManagement ? 'Active Boards' : 'Your Top Boards'}
          </h2>
          <p className="text-xs text-text-muted">
            {isManagement
              ? 'Boards sorted by task volume and delivery progress'
              : 'Ranked by most tasks assigned to you'}
          </p>
        </div>

        {/* Toggle button (All Workspaces <-> Current Workspace), no "View all" link */}
        <button
          type="button"
          onClick={onToggleScope}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface border border-border/80 text-text-secondary hover:text-text-primary hover:bg-surface-muted shadow-2xs transition-colors cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-primary" />
          <span>{scope === 'all_workspaces' ? 'All Workspaces' : 'Current Workspace'}</span>
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={scope}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {displayBoards.length === 0 && !canCreateBoard ? (
            <div className="bg-surface border border-dashed border-border rounded-2xl p-8 text-center">
              <FolderKanban className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-50" />
              <p className="text-xs font-semibold text-text-secondary">No assigned boards yet</p>
              <p className="text-[11px] text-text-muted mt-0.5">Boards with tasks assigned to you will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayBoards.map((b, idx) => {
                const isHero = idx === 0;
                const linkTo = `/w/${b.workspace_id}/p/${b.id}/board`;

                if (isHero) {
                  return (
                    <Link
                      key={b.id}
                      to={linkTo}
                      className="sm:col-span-2 group relative overflow-hidden bg-surface border border-border/80 hover:border-primary/40 rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between min-h-[164px]"
                    >
                      {/* Subtle geometric cobalt accent (Sample 1 + Meridian) */}
                      <div className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-primary/10 group-hover:bg-primary/15 transition-colors" />
                      <div className="pointer-events-none absolute right-6 top-6 w-20 h-20 rounded-full bg-sky-400/15" />

                      <div className="relative z-10 flex items-start justify-between gap-4">
                        <div className="min-w-0 space-y-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-tint text-primary border border-primary/20">
                            <Sparkles className="w-3 h-3" />
                            <span>{b.workspace_name}</span>
                          </span>
                          <h3 className="text-lg font-extrabold text-text-primary group-hover:text-primary transition-colors truncate">
                            {b.name}
                          </h3>
                          <p className="text-xs text-text-secondary">
                            {isManagement
                              ? `${b.completed_cards} of ${b.total_cards} tasks completed`
                              : `${b.my_assigned} assigned to you · ${b.my_open} open`}
                          </p>
                        </div>
                        <CircularRing percent={b.completion_pct} size={50} strokeWidth={4.5} />
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-3 pt-4 mt-2 border-t border-border/50">
                        <div className="flex items-center -space-x-2">
                          {(b.members || []).map((m) => (
                            <Avatar
                              key={m.id}
                              name={m.name}
                              src={m.avatar_url}
                              size="xs"
                              className="ring-2 ring-surface"
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                          <span>Open board</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={b.id}
                    to={linkTo}
                    className="group bg-surface border border-border/80 hover:border-primary/40 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between min-h-[164px]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block truncate">
                          {b.workspace_name}
                        </span>
                        <h3 className="text-sm font-extrabold text-text-primary group-hover:text-primary transition-colors truncate mt-0.5">
                          {b.name}
                        </h3>
                      </div>
                      <CircularRing percent={b.completion_pct} size={40} strokeWidth={4} />
                    </div>

                    <div className="space-y-3 pt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary font-medium">
                          {isManagement ? `${b.total_cards} tasks` : `${b.my_assigned} assigned`}
                        </span>
                        {b.my_overdue > 0 && !isManagement && (
                          <span className="text-[11px] font-bold text-rose-500">{b.my_overdue} overdue</span>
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

              {canCreateBoard && onCreateBoard && (
                <button
                  type="button"
                  onClick={onCreateBoard}
                  className="group bg-surface-muted/40 hover:bg-primary-tint/40 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl p-4 min-h-[164px] flex flex-col items-center justify-center gap-2 text-text-secondary hover:text-primary transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-surface border border-border group-hover:border-primary/40 flex items-center justify-center shadow-2xs">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold">Create Board</span>
                </button>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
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
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-text-primary tracking-tight">Recent Activities</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {activities.slice(0, 3).map((act, idx) => (
          <button
            key={act.id}
            type="button"
            onClick={() => onOpenActivity?.(act)}
            className="text-left bg-surface border border-border/80 hover:border-primary/40 rounded-xl p-3.5 shadow-2xs transition-all flex items-start gap-3 cursor-pointer group"
          >
            <span className={`w-1 h-9 rounded-full shrink-0 mt-0.5 ${accentColors[idx % accentColors.length]}`} />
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
  workspaceId,
  onOpenCard
}) {
  const stats = personal?.stats || {};
  const completed = Number(stats.completed || 0);
  const total = Number(stats.total_assigned || 0);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const completedRecent = personal?.completed_recent || [];

  return (
    <aside className="space-y-5">
      {/* 1. User Profile Card (Sample 2) */}
      <div className="bg-surface border border-border/80 rounded-2xl p-5 shadow-2xs text-center space-y-4">
        <div className="flex flex-col items-center">
          <Avatar
            name={user?.name}
            src={user?.avatar_url || user?.avatar}
            user={user}
            size="lg"
            className="ring-4 ring-primary/10"
          />
          <h3 className="text-sm font-extrabold text-text-primary mt-2.5">{user?.name}</h3>
          <div className="flex items-center gap-1.5 mt-1">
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

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/60">
          <div>
            <span className="text-[11px] text-text-muted block">In Progress</span>
            <span className="text-base font-extrabold text-text-primary tabular-nums">{stats.in_progress || 0}</span>
          </div>
          <div>
            <span className="text-[11px] text-text-muted block">Completed</span>
            <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{completed}</span>
          </div>
          <div>
            <span className="text-[11px] text-text-muted block">Overdue</span>
            <span className={`text-base font-extrabold tabular-nums ${(stats.overdue || 0) > 0 ? 'text-rose-500' : 'text-text-primary'}`}>
              {stats.overdue || 0}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Cobalt Hero Progress Card (Sample 1) */}
      <div className="space-y-3">
        <Link
          to={`/w/${workspaceId}/my-tasks`}
          className="block bg-primary hover:bg-primary-hover text-white rounded-2xl p-5 shadow-md transition-all group"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black tabular-nums">{completed}</span>
                <span className="text-sm font-semibold text-white/75">/ {total}</span>
              </div>
              <p className="text-xs font-medium text-white/85 mt-0.5">My Tasks Done</p>
            </div>
            <div className="w-10 h-14 rounded-xl bg-white text-primary flex items-center justify-center shadow-xs group-hover:translate-x-0.5 transition-transform">
              <ChevronRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </Link>

        {/* 2 compact sub-cards (Sample 1) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface border border-border/80 rounded-2xl p-3.5 shadow-2xs">
            <span className="text-base font-extrabold text-text-primary tabular-nums block">
              {stats.due_this_week || 0} Tasks
            </span>
            <span className="text-[11px] text-text-muted">Due this week</span>
          </div>
          <div className="bg-surface border border-border/80 rounded-2xl p-3.5 shadow-2xs">
            <span className="text-base font-extrabold text-text-primary tabular-nums block">
              {roleContext?.is_tester ? `${stats.awaiting_verification || 0} QA` : `${stats.in_review || 0} Review`}
            </span>
            <span className="text-[11px] text-text-muted">
              {roleContext?.is_tester ? 'Awaiting verification' : 'In review stage'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Mini Calendar (Sample 2) */}
      <MiniCalendarCard dueDates={personal?.calendar_due_dates || []} onOpenCard={onOpenCard} />

      {/* 4. Recently Completed (Sample 1) */}
      <div className="bg-surface border border-border/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-text-primary tracking-tight">Completed Tasks</h3>
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>

        {completedRecent.length === 0 ? (
          <p className="text-xs text-text-muted py-2">No completed tasks yet.</p>
        ) : (
          <div className="space-y-2.5">
            {completedRecent.map((item) => (
              <Link
                key={item.id}
                to={`/w/${item.workspace_id}/p/${item.board_id}/board?card=${item.id}`}
                className="flex items-center justify-between gap-3 p-2 -mx-2 rounded-xl hover:bg-surface-muted transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-text-primary truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-text-muted truncate">{item.board_name}</p>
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
