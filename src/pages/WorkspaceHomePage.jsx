// client/src/pages/WorkspaceHomePage.jsx
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User as UserIcon,
  Calendar,
  CheckSquare,
  AlertCircle,
  Clock,
  Users,
  CalendarCheck,
  ShieldCheck,
  RefreshCw,
  ArrowUpRight
} from 'lucide-react';
import { format } from 'date-fns';
import { getWorkspaceDashboard } from '../api/workspaces';
import { getTimeBasedGreeting, fetchServerGreeting } from '../lib/serverTime';
import { Tabs } from '../components/ui/Tabs';
import Button from '../components/ui/Button';
import DashboardSkeleton from '../components/Dashboard/DashboardSkeleton';
import {
  TopBoardsBento,
  WeeklyBarChart,
  RecentActivitiesStrip,
  PersonalProgressRail
} from '../components/Dashboard/DashboardWidgets';

export default function WorkspaceHomePage({
  workspace,
  user,
  onCreateBoard
}) {
  const navigate = useNavigate();
  const { workspaceId } = useParams();
  const currentWsId = Number(workspace?.id || workspaceId);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 'management' (default for Owner/Admin/PM) or 'personal' (default for Team Member/QA)
  const [viewTab, setViewTab] = useState(null);
  // 'all_workspaces' | 'current_workspace'
  const [boardScope, setBoardScope] = useState('all_workspaces');
  const [greeting, setGreeting] = useState(() => getTimeBasedGreeting());

  useEffect(() => {
    document.title = `Dashboard | Meridian`;
    fetchServerGreeting()
      .then((g) => {
        if (g) setGreeting(g);
      })
      .catch(() => {});
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!currentWsId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getWorkspaceDashboard(currentWsId);
      setDashboard(data);
      setViewTab((prev) => {
        if (prev) return prev;
        return data?.role_context?.can_view_management ? 'management' : 'personal';
      });
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [currentWsId]);

  useEffect(() => {
    setViewTab(null);
    loadDashboard();
  }, [loadDashboard]);

  const roleContext = dashboard?.role_context || {};
  const personal = dashboard?.personal || {};
  const management = dashboard?.management || null;
  const canViewManagement = Boolean(roleContext.can_view_management && management);
  const activeMode = canViewManagement && viewTab === 'management' ? 'management' : 'personal';

  const scopedPersonalBoards = useMemo(() => {
    const list = personal.top_boards || [];
    if (boardScope === 'current_workspace') {
      return list.filter((b) => Number(b.workspace_id) === currentWsId);
    }
    return list;
  }, [personal.top_boards, boardScope, currentWsId]);

  const scopedManagementBoards = useMemo(() => {
    const list = management?.top_boards || [];
    if (boardScope === 'current_workspace') {
      return list.filter((b) => Number(b.workspace_id) === currentWsId);
    }
    return list;
  }, [management?.top_boards, boardScope, currentWsId]);

  const handleOpenCard = (card) => {
    const ws = card.workspace_id || currentWsId;
    if (card.board_id && card.id) {
      navigate(`/w/${ws}/p/${card.board_id}/board?card=${card.id}`);
    } else if (card.board_id) {
      navigate(`/w/${ws}/p/${card.board_id}/board`);
    }
  };

  const handleOpenActivity = (act) => {
    const ws = act.workspace_id || currentWsId;
    if (act.card_id && act.board_id) {
      navigate(`/w/${ws}/p/${act.board_id}/board?card=${act.card_id}`);
    } else if (act.board_id) {
      navigate(`/w/${ws}/p/${act.board_id}/board`);
    }
  };

  if (loading && !dashboard) {
    return <DashboardSkeleton />;
  }

  if (error && !dashboard) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-app text-center">
        <div className="w-12 h-12 rounded-2xl bg-danger-tint text-danger flex items-center justify-center mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-text-primary">Could not load dashboard</h2>
        <p className="text-xs text-text-muted mt-1 mb-4 max-w-sm">{error}</p>
        <Button variant="primary" size="sm" onClick={loadDashboard} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Retry
        </Button>
      </div>
    );
  }

  const firstName = (user?.name || 'there').split(' ')[0];
  const priorityTasks = personal.priority_tasks || [];
  const attentionTasks = management?.attention_tasks || [];
  const trackerPulse = management?.daily_tracker_pulse || {};
  const mgmtStats = management?.stats || {};

  return (
    <div className="flex-1 h-full overflow-y-auto bg-app select-none text-left p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ============================================================ */}
        {/* LEFT / CENTER BENTO AREA                                     */}
        {/* ============================================================ */}
        <div className="xl:col-span-8 space-y-6 min-w-0">
          {/* Greeting + Role View Toggle (for PM / Admin / Owner) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary tracking-tight">
                {greeting}, <span className="text-primary">{firstName}</span>
              </h2>
              <p className="text-xs sm:text-sm text-text-muted mt-0.5">
                {activeMode === 'management'
                  ? roleContext.is_owner || roleContext.is_admin
                    ? `Organization overview across ${workspace?.name || 'your workspaces'}.`
                    : `Delivery & team overview for ${workspace?.name || 'this workspace'}.`
                  : 'Your top boards and personal task progress across workspaces.'}
              </p>
            </div>

            {canViewManagement && (
              <Tabs
                tabs={[
                  {
                    id: 'management',
                    label: roleContext.is_owner || roleContext.is_admin ? 'Overview' : 'Team Overview',
                    icon: LayoutDashboard
                  },
                  {
                    id: 'personal',
                    label: 'My Work',
                    icon: UserIcon
                  }
                ]}
                activeTab={activeMode}
                onChange={setViewTab}
                ariaLabel="Dashboard perspective"
              />
            )}
          </div>

          {activeMode === 'management' ? (
            <>
              {/* MANAGEMENT: Top Boards Bento */}
              <TopBoardsBento
                boards={scopedManagementBoards}
                scope={boardScope}
                onToggleScope={() => setBoardScope((s) => (s === 'all_workspaces' ? 'current_workspace' : 'all_workspaces'))}
                canCreateBoard={Boolean(roleContext.can_create_board)}
                onCreateBoard={onCreateBoard}
                isManagement={true}
              />

              {/* MANAGEMENT: Weekly Velocity + Daily Tracker & Attention Queue */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <WeeklyBarChart
                  title="This Week — Team Activity"
                  subtitle={management?.scope === 'organization' ? 'Organization-wide daily updates' : 'Workspace daily updates'}
                  data={management?.weekly_velocity || []}
                />

                {/* Daily Tracker Pulse + Attention Queue */}
                <div className="bg-surface border border-border/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary tracking-tight">Workspace Pulse</h3>
                      <p className="text-[11px] text-text-muted mt-0.5">Daily check-ins &amp; items needing attention</p>
                    </div>
                    <Link
                      to={`/w/${currentWsId}/daily-tracker`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span>Daily Tracker</span>
                    </Link>
                  </div>

                  {/* Quick 3-stat strip */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums block">
                        {trackerPulse.updated_today || 0}
                      </span>
                      <span className="text-[10px] font-semibold text-text-secondary">Updated</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                      <span className="text-base font-extrabold text-rose-600 dark:text-rose-400 tabular-nums block">
                        {trackerPulse.blocked || 0}
                      </span>
                      <span className="text-[10px] font-semibold text-text-secondary">Blocked</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-surface-muted border border-border/70">
                      <span className="text-base font-extrabold text-text-primary tabular-nums block">
                        {mgmtStats.overdue_tasks || 0}
                      </span>
                      <span className="text-[10px] font-semibold text-text-secondary">Overdue</span>
                    </div>
                  </div>

                  {/* Attention Cards */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                      Needs Attention ({attentionTasks.length})
                    </p>
                    {attentionTasks.length === 0 ? (
                      <p className="text-xs text-text-muted py-2">No overdue or blocked review items right now.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {attentionTasks.slice(0, 4).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleOpenCard(t)}
                            className="w-full text-left px-3 py-2 rounded-xl bg-surface-muted/50 hover:bg-surface-muted border border-border/50 flex items-center justify-between gap-2 transition-colors cursor-pointer group"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-text-primary truncate group-hover:text-primary">
                                {t.title}
                              </p>
                              <p className="text-[10px] text-text-muted truncate">
                                {t.board_name} · {t.list_name}
                              </p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                t.is_overdue
                                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {t.is_overdue ? 'Overdue' : 'Review'}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {(roleContext.is_owner || roleContext.is_admin) && (
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-primary" />
                        {mgmtStats.total_members || 0} active members
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                        {mgmtStats.pending_invites || 0} pending invites
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <RecentActivitiesStrip
                activities={management?.recent_activities || []}
                onOpenActivity={handleOpenActivity}
              />
            </>
          ) : (
            <>
              {/* PERSONAL / TEAM MEMBER / QA: Top Boards Bento */}
              <TopBoardsBento
                boards={scopedPersonalBoards}
                scope={boardScope}
                onToggleScope={() => setBoardScope((s) => (s === 'all_workspaces' ? 'current_workspace' : 'all_workspaces'))}
                canCreateBoard={Boolean(roleContext.can_create_board)}
                onCreateBoard={onCreateBoard}
                isManagement={false}
              />

              {/* PERSONAL: This Week Chart + Priority Tasks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <WeeklyBarChart
                  title="This Week"
                  subtitle="Your Mon–Sun task updates & completions"
                  data={personal.weekly_activity || []}
                />

                {/* Priority / Upcoming Tasks */}
                <div className="bg-surface border border-border/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary tracking-tight">My Tasks</h3>
                      <p className="text-[11px] text-text-muted mt-0.5">Upcoming &amp; overdue assigned cards</p>
                    </div>
                    <Link
                      to={`/w/${currentWsId}/my-tasks`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                    >
                      <span>Open My Tasks</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {priorityTasks.length === 0 ? (
                    <div className="py-8 text-center">
                      <CheckSquare className="w-7 h-7 text-text-muted mx-auto mb-1.5 opacity-40" />
                      <p className="text-xs font-semibold text-text-secondary">All caught up!</p>
                      <p className="text-[11px] text-text-muted">No open tasks assigned to you right now.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {priorityTasks.slice(0, 5).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleOpenCard(t)}
                          className="w-full text-left p-2.5 rounded-xl bg-surface-muted/40 hover:bg-surface-muted border border-border/50 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-primary-tint text-primary flex items-center justify-center shrink-0">
                              <Clock className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-text-primary truncate group-hover:text-primary">
                                {t.title}
                              </p>
                              <p className="text-[11px] text-text-muted truncate">
                                {t.board_name} · {t.list_name}
                              </p>
                            </div>
                          </div>
                          {t.due_date && (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                t.is_overdue
                                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                  : 'bg-surface border border-border text-text-secondary'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              {format(new Date(t.due_date), 'MMM d')}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <RecentActivitiesStrip
                activities={personal.recent_activities || []}
                onOpenActivity={handleOpenActivity}
              />
            </>
          )}
        </div>

        {/* ============================================================ */}
        {/* RIGHT RAIL: ALWAYS PERSONAL PROGRESS                         */}
        {/* ============================================================ */}
        <div className="xl:col-span-4 min-w-0">
          <PersonalProgressRail
            user={user}
            roleContext={roleContext}
            personal={personal}
            workspaceId={currentWsId}
            onOpenCard={handleOpenCard}
          />
        </div>
      </div>
    </div>
  );
}
