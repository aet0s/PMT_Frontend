// client/src/components/Reports/ReportMemberDetailsDrawer.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Download,
  ExternalLink,
  Calendar,
  FolderKanban,
  ListTodo,
  Clock
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../lib/dateFormat';
import { getReportMemberDetails } from '../../api/workspaces';
import { formatNumber, exportMemberDossierCsv } from './reportsUtils';
import { StatusChip } from './ReportsTeamWorkload';

const CHIP_STYLES = {
  Done: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  Verified: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  Overdue: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  'Awaiting verification': 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  Archived: 'bg-surface-elevated text-text-muted border-border',
  Raised: 'bg-surface-elevated text-text-secondary border-border',
  Open: 'bg-surface-elevated text-text-secondary border-border'
};

export default function ReportMemberDetailsDrawer({
  member,
  workspace,
  workspaceId = 'all',
  boardId = 'all',
  timeframe = 'all',
  onClose,
  canExport = false,
  getBoardUrl
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cards, setCards] = useState([]);
  const [detailMember, setDetailMember] = useState(member);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  useEffect(() => {
    if (!member?.id) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetailMember(member);
    setActiveTab('all');

    getReportMemberDetails(workspaceId, member.id, { boardId, timeframe })
      .then((res) => {
        if (cancelled) return;
        if (res?.member) setDetailMember(res.member);
        setCards(res?.cards || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || 'Failed to load member details');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [member?.id, workspaceId, boardId, timeframe]);

  if (!member) return null;

  const m = detailMember || member;
  const met = m.metrics || {};

  const { filterTabs, filteredCards } = useMemo(() => {
    const isRaised = (c) => Boolean(c.is_raised || c.relation_kind === 'raised');
    const isAssigned = (c) => Boolean(c.is_assigned || c.relation_kind === 'assigned');

    if (m.is_tester) {
      const raisedCards = cards.filter(isRaised);
      const verifiedCards = cards.filter((c) => isRaised(c) && c.is_done);
      const awaitingCards = cards.filter((c) => isRaised(c) && !c.is_done && !c.is_archived && c.stage === 'review');
      const overdueCards = cards.filter((c) => c.is_overdue);
      const assignedCards = cards.filter(isAssigned);
      const assignedDoneCards = cards.filter((c) => isAssigned(c) && c.is_done);

      const tabs = [
        { key: 'all', label: 'All', count: cards.length, list: cards },
        { key: 'raised', label: 'Raised', count: met.raised ?? raisedCards.length, list: raisedCards },
        { key: 'verified', label: 'Verified', count: met.verified_closed ?? verifiedCards.length, list: verifiedCards },
        { key: 'awaiting', label: 'Awaiting QA', count: met.awaiting_verification ?? awaitingCards.length, list: awaitingCards },
        { key: 'overdue', label: 'Overdue', count: (met.open_overdue || 0) + (met.own_overdue || 0), list: overdueCards },
        { key: 'assigned', label: 'Assigned to Tester', count: met.own_tasks ?? assignedCards.length, list: assignedCards },
        { key: 'assigned_done', label: 'Assigned Completed', count: met.own_completed ?? assignedDoneCards.length, list: assignedDoneCards }
      ];
      const active = tabs.find((t) => t.key === activeTab) || tabs[0];
      return { filterTabs: tabs, filteredCards: active.list };
    }

    const completedCards = cards.filter((c) => c.is_done);
    const openCards = cards.filter((c) => !c.is_done && !c.is_archived);
    const overdueCards = cards.filter((c) => c.is_overdue);

    const tabs = [
      { key: 'all', label: 'All', count: cards.length, list: cards },
      { key: 'assigned', label: 'Assigned', count: met.assigned ?? cards.length, list: cards },
      { key: 'completed', label: 'Completed', count: met.completed ?? completedCards.length, list: completedCards },
      { key: 'open', label: 'Open', count: met.open ?? openCards.length, list: openCards },
      { key: 'overdue', label: 'Overdue', count: met.overdue ?? overdueCards.length, list: overdueCards }
    ];
    const active = tabs.find((t) => t.key === activeTab) || tabs[0];
    return { filterTabs: tabs, filteredCards: active.list };
  }, [cards, m.is_tester, met, activeTab]);

  const toggleTab = (key) => {
    setActiveTab((prev) => (prev === key ? 'all' : key));
  };

  const handleExport = () => {
    exportMemberDossierCsv({ member: m, workspace, cards });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label={`${m.name} report details`}>
      <div className="fixed inset-0 bg-text-primary/40 transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex w-full sm:w-auto sm:pl-10 pointer-events-none">
        <div className="w-full sm:w-screen sm:max-w-md md:max-w-xl bg-surface border-l border-border shadow-2xl flex flex-col h-full max-h-[100dvh] min-h-0 pointer-events-auto">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-border bg-surface-elevated/40 shrink-0 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="md" className="w-10 h-10 text-sm shrink-0 border border-border" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-sm sm:text-base font-bold text-text-primary truncate">{m.name}</h2>
                    {m.is_tester && <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0">QA</Badge>}
                    <StatusChip status={m.status} />
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">{m.summary}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canExport && (
                  <Button
                    variant="outline"
                    onClick={handleExport}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    className="h-9 px-3 text-xs font-semibold"
                  >
                    Export CSV
                  </Button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors cursor-pointer"
                  aria-label="Close details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clickable Stat Tiles (act as quick filters) */}
            {m.is_tester ? (
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => toggleTab('raised')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'raised' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Raised</span>
                    <span className="text-sm font-bold text-text-primary">{formatNumber(met.raised)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTab('verified')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'verified' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Verified</span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(met.verified_closed)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTab('awaiting')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'awaiting' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Awaiting QA</span>
                    <span className="text-sm font-bold text-text-primary">{formatNumber(met.awaiting_verification)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTab('overdue')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'overdue' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Overdue</span>
                    <span className={`text-sm font-bold ${(met.open_overdue || 0) + (met.own_overdue || 0) > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>
                      {formatNumber((met.open_overdue || 0) + (met.own_overdue || 0))}
                    </span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => toggleTab('assigned')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'assigned' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Assigned to Tester</span>
                    <span className="text-sm font-bold text-text-primary">{formatNumber(met.own_tasks || 0)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTab('assigned_done')}
                    className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                      activeTab === 'assigned_done' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted block">Assigned Completed</span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(met.own_completed || 0)}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => toggleTab('assigned')}
                  className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                    activeTab === 'assigned' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <span className="text-[10px] text-text-muted block">Assigned</span>
                  <span className="text-sm font-bold text-text-primary">{formatNumber(met.assigned)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTab('completed')}
                  className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                    activeTab === 'completed' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <span className="text-[10px] text-text-muted block">Completed</span>
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(met.completed)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTab('open')}
                  className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                    activeTab === 'open' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <span className="text-[10px] text-text-muted block">Open</span>
                  <span className="text-sm font-bold text-text-primary">{formatNumber(met.open)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTab('overdue')}
                  className={`bg-surface p-2 rounded-lg border transition-colors cursor-pointer ${
                    activeTab === 'overdue' ? 'border-primary ring-1 ring-primary/40 bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <span className="text-[10px] text-text-muted block">Overdue</span>
                  <span className={`text-sm font-bold ${met.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>
                    {formatNumber(met.overdue)}
                  </span>
                </button>
              </div>
            )}

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar" role="tablist" aria-label="Filter member cards">
              {filterTabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-primary text-white border-primary shadow-xs'
                        : 'bg-surface text-text-secondary border-border hover:text-text-primary hover:bg-surface-elevated'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[10px] tabular-nums ${isActive ? 'text-white/90' : 'text-text-muted'}`}>
                      {formatNumber(tab.count)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtered Card List */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-2.5 custom-scrollbar overscroll-contain">
            {loading ? (
              <div className="space-y-2.5">
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
              </div>
            ) : error ? (
              <div className="p-4 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
                {error}
              </div>
            ) : filteredCards.length === 0 ? (
              <div className="py-12 text-center text-text-muted border border-dashed border-border rounded-xl">
                <ListTodo className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-semibold text-text-secondary">
                  {cards.length === 0 ? 'No cards in this period' : 'No cards in this tab'}
                </p>
              </div>
            ) : (
              filteredCards.map((task) => {
                const targetWsId = task.workspace_id || workspace?.id;
                const cardUrl = targetWsId
                  ? `/w/${targetWsId}/p/${task.board_id}/board?card=${task.id}`
                  : (getBoardUrl ? getBoardUrl(task.board_id, task.id) : `/b/${task.board_id}?card=${task.id}`);
                const chipClass = CHIP_STYLES[task.status_chip] || CHIP_STYLES.Open;

                return (
                  <div
                    key={`${task.relation_kind}-${task.id}`}
                    className="p-3 rounded-lg border border-border bg-surface-elevated/40 hover:border-primary/40 hover:bg-surface-elevated transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={cardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-text-primary group-hover:text-primary transition-colors flex items-center gap-1 min-w-0"
                      >
                        <span className="truncate">{task.title}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </a>

                      <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${chipClass}`}>
                        {task.status_chip}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 text-[11px] text-text-muted flex-wrap">
                      <span className="flex items-center gap-1">
                        <FolderKanban className="w-3 h-3" />
                        <span className="truncate max-w-[130px]">{task.board_name}</span>
                      </span>
                      <span>›</span>
                      <span className="truncate max-w-[110px]">{task.list_name}</span>
                      {task.assignees?.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-[160px]">
                            {task.assignees.map((a) => a.name).join(', ')}
                          </span>
                        </>
                      )}
                      {task.due_date && (
                        <>
                          <span>·</span>
                          <span className={`flex items-center gap-1 ${task.is_overdue ? 'text-rose-500 font-medium' : ''}`}>
                            <Calendar className="w-3 h-3" />
                            {formatDate(task.due_date)}
                          </span>
                        </>
                      )}
                      {task.is_done && task.cycle_days != null && (
                        <>
                          <span>·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              task.is_slow || task.completed_late
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-text-muted'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            Took {task.cycle_days}d{task.completed_late ? ' (Late)' : ''}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
