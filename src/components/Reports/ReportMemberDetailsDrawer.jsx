// client/src/components/Reports/ReportMemberDetailsDrawer.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
  Archive,
  Clock,
  Info
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { getMemberContributionDetails } from '../../api/workspaces';
import { formatNumber, exportMemberDossierCsv } from './reportsUtils';
import { formatReviewDuration } from './teamContributionConfig';

function CardRow({ task, workspace, getBoardUrl, showActionKind = false }) {
  const targetWsId = task.workspace_id || workspace?.id;
  const cardUrl = targetWsId
    ? `/w/${targetWsId}/p/${task.board_id}/board?card=${task.id}`
    : (getBoardUrl ? getBoardUrl(task.board_id, task.id) : `/b/${task.board_id}?card=${task.id}`);

  const actionLabel = task.action_kind === 'verified'
    ? 'Verified & closed'
    : task.action_kind === 'sent_back'
    ? 'Sent back'
    : task.action_kind === 'raised'
    ? 'Raised'
    : null;

  return (
    <div className="p-3 rounded-lg border border-border bg-surface-elevated/40 hover:border-primary/40 hover:bg-surface-elevated transition-colors group">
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

        <div className="flex items-center gap-1.5 shrink-0">
          {showActionKind && actionLabel && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface-elevated text-text-secondary border border-border">
              {actionLabel}
            </span>
          )}
          {task.is_archived ? (
            <span className="text-[10px] font-medium text-text-muted bg-surface-elevated px-2 py-0.5 rounded border border-border flex items-center gap-1">
              <Archive className="w-2.5 h-2.5" /> Archived
            </span>
          ) : task.is_done ? (
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
              <CheckCircle2 className="w-2.5 h-2.5" /> Done
            </span>
          ) : task.is_overdue ? (
            <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 flex items-center gap-1">
              <AlertTriangle className="w-2.5 h-2.5" /> Overdue
            </span>
          ) : (
            <Badge variant="outline" className="text-[10px] capitalize">
              {task.list_name || task.stage || 'Open'}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-1.5 text-[11px] text-text-muted flex-wrap">
        <span className="flex items-center gap-1">
          <FolderKanban className="w-3 h-3" />
          <span className="truncate max-w-[140px]">{task.board_name}</span>
        </span>
        <span>·</span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{task.age_days ?? 0}d old</span>
        </span>
      </div>
    </div>
  );
}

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
  const [ownedCards, setOwnedCards] = useState([]);
  const [qualityCards, setQualityCards] = useState([]);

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

    getMemberContributionDetails(workspaceId, member.id, {
      boardId,
      timeframe,
      limit: 25,
      offset: 0
    })
      .then((res) => {
        if (cancelled) return;
        setOwnedCards(res?.owned_cards || []);
        setQualityCards(res?.quality_cards || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || 'Failed to load member card details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [member?.id, workspaceId, boardId, timeframe]);

  if (!member) return null;

  const laneLabel = member.lane === 'quality'
    ? 'Quality & coordination'
    : member.lane === 'delivery'
    ? 'Delivery'
    : 'No activity';

  const handleExport = () => {
    exportMemberDossierCsv({ member, workspace, ownedCards, qualityCards });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label={`${member.name} contribution details`}>
      <div className="fixed inset-0 bg-text-primary/40 transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex w-full sm:w-auto sm:pl-10 pointer-events-none">
        <div className="w-full sm:w-screen sm:max-w-lg md:max-w-xl bg-surface border-l border-border shadow-2xl flex flex-col h-full max-h-[100dvh] min-h-0 pointer-events-auto">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-border bg-surface-elevated/40 shrink-0 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar src={member.avatar_url} alt={member.name} name={member.name} size="md" className="w-10 h-10 text-sm shrink-0 border border-border" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-bold text-text-primary truncate">{member.name}</h2>
                    <Badge variant="secondary" className="text-[10px] font-medium">{member.role || 'Member'}</Badge>
                    <Badge variant="outline" className="text-[10px] font-medium">{laneLabel}</Badge>
                  </div>
                  <p className="text-xs text-text-muted truncate mt-0.5">{member.email}</p>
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

            {/* Both lanes' metrics always visible */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-center">
              <div className="bg-surface p-2.5 rounded-lg border border-border space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted text-left">Delivery</p>
                <div className="grid grid-cols-4 gap-1">
                  <div>
                    <span className="block text-[10px] text-text-muted">Open</span>
                    <span className="text-xs font-bold text-text-primary">{formatNumber(member.open_now)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Done</span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(member.done_in_period)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">On time</span>
                    <span className="text-xs font-bold text-text-primary">{member.on_time_pct === null ? 'n/a' : `${member.on_time_pct}%`}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Overdue</span>
                    <span className={`text-xs font-bold ${member.overdue_now > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>
                      {formatNumber(member.overdue_now)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-surface p-2.5 rounded-lg border border-border space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted text-left">Quality &amp; coordination</p>
                <div className="grid grid-cols-5 gap-1">
                  <div>
                    <span className="block text-[10px] text-text-muted">Raised</span>
                    <span className="text-xs font-bold text-text-primary">{formatNumber(member.cards_raised)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Verified</span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(member.verified_closed)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Rework</span>
                    <span className="text-xs font-bold text-text-secondary">{formatNumber(member.sent_back)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Waiting</span>
                    <span className="text-xs font-bold text-text-secondary">{formatNumber(member.waiting_on_others)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted">Review</span>
                    <span className="text-xs font-bold text-text-primary">{formatReviewDuration(member.avg_review_hours)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-text-muted bg-surface p-2.5 rounded-lg border border-border">
              <Info className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span>
                {member.status_label}: {member.status_reason}. Period counts use completion, creation, or review move dates rather than card creation alone.
              </span>
            </div>
          </div>

          {/* Lazy-loaded Card Lists */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-6 custom-scrollbar overscroll-contain">
            {loading ? (
              <div className="space-y-3">
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
                <div className="h-14 bg-surface-elevated rounded-lg animate-pulse" />
              </div>
            ) : error ? (
              <div className="p-4 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
                {error}
              </div>
            ) : (
              <>
                <section aria-label="Cards they own" className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                      Cards they own ({ownedCards.length})
                    </h3>
                  </div>
                  {ownedCards.length === 0 ? (
                    <p className="text-xs text-text-muted py-4 text-center border border-dashed border-border rounded-lg">
                      No owned cards in this period.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {ownedCards.map((t) => (
                        <CardRow key={`owned-${t.id}`} task={t} workspace={workspace} getBoardUrl={getBoardUrl} />
                      ))}
                    </div>
                  )}
                </section>

                <section aria-label="Cards they raised, verified or sent back" className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                      Cards they raised, verified or sent back ({qualityCards.length})
                    </h3>
                  </div>
                  {qualityCards.length === 0 ? (
                    <p className="text-xs text-text-muted py-4 text-center border border-dashed border-border rounded-lg">
                      No raised, verified, or sent-back cards in this period.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {qualityCards.map((t) => (
                        <CardRow key={`qual-${t.id}`} task={t} workspace={workspace} getBoardUrl={getBoardUrl} showActionKind />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
