// client/src/components/Reports/ReportsTeamWorkload.jsx
import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ArrowRight,
  Info,
  AlertCircle
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import { formatNumber } from './reportsUtils';
import { METRIC_DEFINITIONS, formatReviewDuration } from './teamContributionConfig';

const STATUS_PRIORITY = {
  needs_attention: 0,
  on_track: 1,
  light_period: 2,
  no_activity: 3
};

const STATUS_STYLES = {
  needs_attention: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  on_track: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  light_period: 'bg-surface-elevated text-text-secondary border-border',
  no_activity: 'bg-surface-elevated text-text-muted border-border'
};

function getMetricTooltip(key) {
  return METRIC_DEFINITIONS.find((d) => d.key === key)?.shortTip || '';
}

function sortLaneMembers(list, sortKey, sortDir) {
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (sortKey === 'status') {
      const pa = STATUS_PRIORITY[a.status_code] ?? 9;
      const pb = STATUS_PRIORITY[b.status_code] ?? 9;
      if (pa !== pb) return (pa - pb) * (sortDir === 'desc' ? -1 : 1);
      return (a.name || '').localeCompare(b.name || '');
    }
    if (sortKey === 'name') {
      return (a.name || '').localeCompare(b.name || '') * dir;
    }
    const va = a[sortKey] === null || a[sortKey] === undefined ? -1 : Number(a[sortKey]);
    const vb = b[sortKey] === null || b[sortKey] === undefined ? -1 : Number(b[sortKey]);
    if (va !== vb) return (va - vb) * dir;
    return (a.name || '').localeCompare(b.name || '');
  });
}

function StatusChip({ member }) {
  const style = STATUS_STYLES[member.status_code] || STATUS_STYLES.on_track;
  return (
    <span
      title={member.status_reason || member.status_label}
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${style}`}
    >
      {member.status_label || 'On track'}
    </span>
  );
}

function SortableHeader({ label, colKey, tooltip, activeKey, activeDir, onSort, align = 'center' }) {
  const isActive = activeKey === colKey;
  const justify = align === 'left' ? 'justify-start' : 'justify-center';
  return (
    <th className={`py-2.5 px-3 font-semibold text-text-muted text-[11px] whitespace-nowrap ${align === 'left' ? 'text-left' : 'text-center'}`}>
      <button
        type="button"
        onClick={() => onSort(colKey)}
        title={tooltip}
        className={`inline-flex items-center gap-1 hover:text-text-primary transition-colors cursor-pointer ${justify}`}
      >
        <span>{label}</span>
        <ArrowUpDown className={`w-3 h-3 ${isActive ? 'text-primary' : 'opacity-40'}`} />
      </button>
    </th>
  );
}

export default function ReportsTeamWorkload({
  members = [],
  teamMeta = null,
  onSelectMember,
  canViewTeam = false,
  defaultPageSize = 8,
  onViewAll = null,
  title = 'Team Contribution',
  loading = false,
  error = null
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [needsAttentionOnly, setNeedsAttentionOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showFormula, setShowFormula] = useState(false);
  const [showNoActivity, setShowNoActivity] = useState(false);

  const [deliverySort, setDeliverySort] = useState({ key: 'status', dir: 'asc' });
  const [qualitySort, setQualitySort] = useState({ key: 'status', dir: 'asc' });

  const handleSort = (lane, key) => {
    const setter = lane === 'delivery' ? setDeliverySort : setQualitySort;
    setter((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { key, dir: key === 'status' || key === 'name' ? 'asc' : 'desc' };
    });
  };

  const { deliveryMembers, qualityMembers, noActivityMembers, needsAttentionCount } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let attentionTotal = 0;

    const filtered = members.filter((m) => {
      if (m.status_code === 'needs_attention') attentionTotal++;
      if (q) {
        const matchName = (m.name || '').toLowerCase().includes(q);
        const matchRole = (m.role || '').toLowerCase().includes(q);
        if (!matchName && !matchRole) return false;
      }
      if (needsAttentionOnly && m.status_code !== 'needs_attention') return false;
      return true;
    });

    const deliv = [];
    const qual = [];
    const none = [];

    filtered.forEach((m) => {
      if (m.lane === 'quality') qual.push(m);
      else if (m.lane === 'no_activity') none.push(m);
      else deliv.push(m);
    });

    return {
      deliveryMembers: sortLaneMembers(deliv, deliverySort.key, deliverySort.dir),
      qualityMembers: sortLaneMembers(qual, qualitySort.key, qualitySort.dir),
      noActivityMembers: [...none].sort((a, b) => (a.name || '').localeCompare(b.name || '')),
      needsAttentionCount: attentionTotal
    };
  }, [members, searchQuery, needsAttentionOnly, deliverySort, qualitySort]);

  if (!canViewTeam) {
    return null;
  }

  if (loading) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
        <div className="h-5 w-48 bg-surface-elevated rounded animate-pulse" />
        <div className="h-24 bg-surface-elevated rounded animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6 flex items-center gap-3 text-xs text-rose-600 dark:text-rose-400">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const limit = showAll ? Infinity : Number(defaultPageSize || 8);
  const visibleDelivery = deliveryMembers.slice(0, limit);
  const visibleQuality = qualityMembers.slice(0, limit);
  const hasHiddenRows = deliveryMembers.length > visibleDelivery.length || qualityMembers.length > visibleQuality.length;

  const teamMedianReviewHours = Number(teamMeta?.team_median_review_hours || 0);
  const reviewBarMax = Math.max(48, teamMedianReviewHours * 2);

  return (
    <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
      {/* Header & Controls */}
      <div className="p-4 sm:p-5 border-b border-border space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-text-primary">{title}</h2>
              <Badge variant="outline" className="text-xs">
                {members.length} {members.length === 1 ? 'member' : 'members'}
              </Badge>
              {onViewAll && members.length > Number(defaultPageSize) && (
                <button
                  type="button"
                  onClick={onViewAll}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover hover:underline transition-colors ml-1 cursor-pointer"
                >
                  <span>View all ({members.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              How we measure: contributors are grouped by their primary work in this period — owning delivery cards or raising and verifying quality.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setNeedsAttentionOnly((prev) => !prev)}
              aria-pressed={needsAttentionOnly}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                needsAttentionOnly
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35 font-semibold'
                  : 'bg-surface-elevated text-text-secondary border-border hover:text-text-primary'
              }`}
            >
              Needs attention only{needsAttentionCount > 0 ? ` (${needsAttentionCount})` : ''}
            </button>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search team members by name"
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Collapsible "How this report is calculated" */}
        <div>
          <button
            type="button"
            onClick={() => setShowFormula((prev) => !prev)}
            aria-expanded={showFormula}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>How this report is calculated</span>
            {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showFormula && (
            <div className="mt-2.5 p-3.5 rounded-lg bg-surface-elevated border border-border grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-semibold text-text-primary mb-1.5">Delivery lane</p>
                <ul className="space-y-1 text-text-secondary">
                  {METRIC_DEFINITIONS.filter((d) => d.lane === 'delivery').map((d) => (
                    <li key={d.key}>
                      <span className="font-medium text-text-primary">{d.label}:</span> {d.description}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-text-primary mb-1.5">Quality &amp; coordination lane</p>
                <ul className="space-y-1 text-text-secondary">
                  {METRIC_DEFINITIONS.filter((d) => d.lane === 'quality').map((d) => (
                    <li key={d.key}>
                      <span className="font-medium text-text-primary">{d.label}:</span> {d.description}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {deliveryMembers.length === 0 && qualityMembers.length === 0 && noActivityMembers.length === 0 ? (
        <div className="p-8 text-center bg-surface">
          <Users className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-text-secondary">No team members match this filter</p>
          <p className="text-[11px] text-text-muted mt-0.5">Try clearing your search or toggling off &ldquo;Needs attention only&rdquo;.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {/* LANE 1: DELIVERY */}
          {visibleDelivery.length > 0 && (
            <section aria-label="Delivery contributors">
              <div className="px-4 sm:px-5 py-2.5 bg-surface-elevated/60 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">Delivery</h3>
                  <span className="text-[11px] text-text-muted">({deliveryMembers.length})</span>
                </div>
                <span className="text-[11px] text-text-muted hidden sm:inline">People primarily owning &amp; completing cards</span>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-elevated/30">
                      <SortableHeader label="Member" colKey="name" tooltip="Click to sort by name" activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} align="left" />
                      <SortableHeader label="Open now" colKey="open_now" tooltip={getMetricTooltip('open_now')} activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} />
                      <SortableHeader label="Done in period" colKey="done_in_period" tooltip={getMetricTooltip('done_in_period')} activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} />
                      <SortableHeader label="On time %" colKey="on_time_pct" tooltip={getMetricTooltip('on_time_pct')} activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} />
                      <SortableHeader label="Overdue now" colKey="overdue_now" tooltip={getMetricTooltip('overdue_now')} activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} />
                      <SortableHeader label="Status" colKey="status" tooltip="Click to sort by status" activeKey={deliverySort.key} activeDir={deliverySort.dir} onSort={(k) => handleSort('delivery', k)} />
                      <th className="py-2.5 px-3 text-right text-[11px] font-semibold text-text-muted">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visibleDelivery.map((m) => (
                      <tr
                        key={m.id}
                        onClick={() => onSelectMember(m)}
                        className="hover:bg-surface-elevated/50 cursor-pointer transition-colors group"
                      >
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                            <div className="min-w-0">
                              <p className="font-semibold text-text-primary group-hover:text-primary transition-colors truncate">{m.name}</p>
                              <p className="text-[11px] text-text-muted truncate">
                                {m.role}
                                {m.secondary_chip ? ` · ${m.secondary_chip}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-semibold text-text-primary">{formatNumber(m.open_now)}</td>
                        <td className="py-3.5 px-3 text-center font-semibold text-emerald-700 dark:text-emerald-400">{formatNumber(m.done_in_period)}</td>
                        <td className="py-3.5 px-3 text-center">
                          {m.on_time_pct === null || m.on_time_pct === undefined ? (
                            <span className="text-text-muted" title="Fewer than 3 dated completions in period">n/a</span>
                          ) : (
                            <div className="inline-flex flex-col items-center gap-1 min-w-[64px]">
                              <span className="font-semibold text-text-primary">{m.on_time_pct}%</span>
                              <div className="w-16 bg-surface-elevated rounded-full h-1.5 overflow-hidden border border-border/50">
                                <div className="bg-primary h-full rounded-full" style={{ width: `${Math.min(100, m.on_time_pct)}%` }} />
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={m.overdue_now > 0 ? 'font-bold text-rose-600 dark:text-rose-400' : 'text-text-muted'}>
                            {formatNumber(m.overdue_now)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <StatusChip member={m} />
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-text-muted group-hover:text-primary">
                            View <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border/60">
                {visibleDelivery.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => onSelectMember(m)}
                    className="w-full text-left p-4 hover:bg-surface-elevated/40 transition-colors space-y-3 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text-primary truncate">{m.name}</p>
                          <p className="text-[11px] text-text-muted truncate">
                            {m.role}{m.secondary_chip ? ` · ${m.secondary_chip}` : ''}
                          </p>
                        </div>
                      </div>
                      <StatusChip member={m} />
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center bg-surface-elevated/60 rounded-lg p-2 border border-border/60">
                      <div>
                        <span className="block text-[10px] text-text-muted">Open</span>
                        <span className="text-xs font-bold text-text-primary">{formatNumber(m.open_now)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Done</span>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(m.done_in_period)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">On time</span>
                        <span className="text-xs font-bold text-text-primary">{m.on_time_pct === null ? 'n/a' : `${m.on_time_pct}%`}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Overdue</span>
                        <span className={`text-xs font-bold ${m.overdue_now > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>
                          {formatNumber(m.overdue_now)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* LANE 2: QUALITY & COORDINATION */}
          {visibleQuality.length > 0 && (
            <section aria-label="Quality and coordination contributors">
              <div className="px-4 sm:px-5 py-2.5 bg-surface-elevated/60 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">Quality &amp; coordination</h3>
                  <span className="text-[11px] text-text-muted">({qualityMembers.length})</span>
                </div>
                <span className="text-[11px] text-text-muted hidden sm:inline">People primarily raising, assigning &amp; verifying cards</span>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-elevated/30">
                      <SortableHeader label="Member" colKey="name" tooltip="Click to sort by name" activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} align="left" />
                      <SortableHeader label="Cards raised" colKey="cards_raised" tooltip={getMetricTooltip('cards_raised')} activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <SortableHeader label="Verified & closed" colKey="verified_closed" tooltip={getMetricTooltip('verified_closed')} activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <SortableHeader label="Sent back" colKey="sent_back" tooltip={getMetricTooltip('sent_back')} activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <SortableHeader label="Waiting on others" colKey="waiting_on_others" tooltip={getMetricTooltip('waiting_on_others')} activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <SortableHeader label="Avg review time" colKey="avg_review_hours" tooltip={getMetricTooltip('avg_review_hours')} activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <SortableHeader label="Status" colKey="status" tooltip="Click to sort by status" activeKey={qualitySort.key} activeDir={qualitySort.dir} onSort={(k) => handleSort('quality', k)} />
                      <th className="py-2.5 px-3 text-right text-[11px] font-semibold text-text-muted">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visibleQuality.map((m) => {
                      const reviewPct = m.avg_review_hours !== null && m.avg_review_hours !== undefined
                        ? Math.min(100, Math.round((Number(m.avg_review_hours) / reviewBarMax) * 100))
                        : 0;
                      return (
                        <tr
                          key={m.id}
                          onClick={() => onSelectMember(m)}
                          className="hover:bg-surface-elevated/50 cursor-pointer transition-colors group"
                        >
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                              <div className="min-w-0">
                                <p className="font-semibold text-text-primary group-hover:text-primary transition-colors truncate">{m.name}</p>
                                <p className="text-[11px] text-text-muted truncate">
                                  {m.role}
                                  {m.secondary_chip ? ` · ${m.secondary_chip}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-center font-semibold text-text-primary">{formatNumber(m.cards_raised)}</td>
                          <td className="py-3.5 px-3 text-center font-semibold text-emerald-700 dark:text-emerald-400">{formatNumber(m.verified_closed)}</td>
                          <td className="py-3.5 px-3 text-center font-semibold text-text-secondary">{formatNumber(m.sent_back)}</td>
                          <td className="py-3.5 px-3 text-center text-text-secondary">{formatNumber(m.waiting_on_others)}</td>
                          <td className="py-3.5 px-3 text-center">
                            {m.avg_review_hours === null || m.avg_review_hours === undefined ? (
                              <span className="text-text-muted" title="Fewer than 3 reviews in period">n/a</span>
                            ) : (
                              <div className="inline-flex flex-col items-center gap-1 min-w-[64px]">
                                <span className="font-semibold text-text-primary">{formatReviewDuration(m.avg_review_hours)}</span>
                                <div className="w-16 bg-surface-elevated rounded-full h-1.5 overflow-hidden border border-border/50">
                                  <div className="bg-primary h-full rounded-full" style={{ width: `${reviewPct}%` }} />
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <StatusChip member={m} />
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-text-muted group-hover:text-primary">
                              View <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border/60">
                {visibleQuality.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => onSelectMember(m)}
                    className="w-full text-left p-4 hover:bg-surface-elevated/40 transition-colors space-y-3 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text-primary truncate">{m.name}</p>
                          <p className="text-[11px] text-text-muted truncate">
                            {m.role}{m.secondary_chip ? ` · ${m.secondary_chip}` : ''}
                          </p>
                        </div>
                      </div>
                      <StatusChip member={m} />
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 text-center bg-surface-elevated/60 rounded-lg p-2 border border-border/60">
                      <div>
                        <span className="block text-[10px] text-text-muted">Raised</span>
                        <span className="text-xs font-bold text-text-primary">{formatNumber(m.cards_raised)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Verified</span>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(m.verified_closed)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Rework</span>
                        <span className="text-xs font-bold text-text-secondary">{formatNumber(m.sent_back)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Waiting</span>
                        <span className="text-xs font-bold text-text-secondary">{formatNumber(m.waiting_on_others)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-text-muted">Review</span>
                        <span className="text-xs font-bold text-text-primary">{formatReviewDuration(m.avg_review_hours)}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Show all / Collapse expand bar */}
          {(hasHiddenRows || (showAll && (deliveryMembers.length > Number(defaultPageSize) || qualityMembers.length > Number(defaultPageSize)))) && (
            <div className="px-4 sm:px-5 py-2.5 bg-surface-elevated/30 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                {showAll ? 'Show fewer' : 'Show all'}
              </button>
            </div>
          )}

          {/* Collapsed "No activity in this period" group */}
          {noActivityMembers.length > 0 && (
            <div className="bg-surface-elevated/20">
              <button
                type="button"
                onClick={() => setShowNoActivity((prev) => !prev)}
                aria-expanded={showNoActivity}
                className="w-full px-4 sm:px-5 py-2.5 flex items-center justify-between text-xs text-text-muted hover:text-text-primary transition-colors cursor-pointer"
              >
                <span className="font-medium">No activity in this period ({noActivityMembers.length})</span>
                {showNoActivity ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showNoActivity && (
                <div className="px-4 sm:px-5 pb-3.5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {noActivityMembers.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => onSelectMember(m)}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border bg-surface hover:border-primary/40 text-left transition-colors cursor-pointer"
                    >
                      <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-7 h-7 text-xs shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-text-primary truncate">{m.name}</p>
                        <p className="text-[11px] text-text-muted truncate">{m.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
