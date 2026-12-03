// client/src/components/Reports/ReportsTeamWorkload.jsx
import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  ChevronRight,
  ChevronLeft,
  ArrowUpDown,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  MinusCircle
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import { formatNumber } from './reportsUtils';

export const STATUS_ORDER = {
  at_risk: 0,
  needs_attention: 1,
  on_track: 2,
  no_work: 3
};

const STATUS_META = {
  at_risk: {
    Icon: AlertOctagon,
    classes: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25'
  },
  needs_attention: {
    Icon: AlertTriangle,
    classes: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25'
  },
  on_track: {
    Icon: CheckCircle2,
    classes: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
  },
  no_work: {
    Icon: MinusCircle,
    classes: 'bg-surface-elevated text-text-muted border-border'
  }
};

export function StatusChip({ status }) {
  const code = status?.code || 'on_track';
  const label = status?.label || 'On track';
  const meta = STATUS_META[code] || STATUS_META.on_track;
  const Icon = meta.Icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${meta.classes}`}>
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

function sortMembers(list, sortKey, sortDir) {
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (sortKey === 'status') {
      const pa = STATUS_ORDER[a.status?.code] ?? 9;
      const pb = STATUS_ORDER[b.status?.code] ?? 9;
      if (pa !== pb) return (pa - pb) * (sortDir === 'desc' ? -1 : 1);
      return (a.name || '').localeCompare(b.name || '');
    }
    if (sortKey === 'name') {
      return (a.name || '').localeCompare(b.name || '') * dir;
    }
    const rawA = a.metrics?.[sortKey];
    const rawB = b.metrics?.[sortKey];
    const va = rawA === null || rawA === undefined ? -1 : Number(rawA);
    const vb = rawB === null || rawB === undefined ? -1 : Number(rawB);
    if (va !== vb) return (va - vb) * dir;
    return (a.name || '').localeCompare(b.name || '');
  });
}

function SortTh({ label, colKey, activeKey, onSort, align = 'center' }) {
  const isActive = activeKey === colKey;
  return (
    <th className={`py-2.5 px-3 text-[11px] font-semibold text-text-muted whitespace-nowrap ${align === 'left' ? 'text-left' : 'text-center'}`}>
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className={`inline-flex items-center gap-1 hover:text-text-primary transition-colors cursor-pointer ${align === 'left' ? 'justify-start' : 'justify-center'}`}
      >
        <span>{label}</span>
        <ArrowUpDown className={`w-3 h-3 ${isActive ? 'text-primary' : 'opacity-40'}`} aria-hidden="true" />
      </button>
    </th>
  );
}

function ProgressCell({ pct }) {
  if (pct === null || pct === undefined) {
    return (
      <span className="text-xs text-text-muted" title="Shown when at least 3 items are in the period">
        n/a
      </span>
    );
  }
  return (
    <div className="inline-flex items-center gap-2 min-w-[84px]">
      <div className="w-14 bg-surface-elevated rounded-full h-1.5 overflow-hidden border border-border/60">
        <div className="bg-primary h-full rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <span className="text-xs font-semibold text-text-primary tabular-nums">{pct}%</span>
    </div>
  );
}

export default function ReportsTeamWorkload({
  members = [],
  pagination = null,
  loading = false,
  searchQuery: controlledSearch,
  onSearchChange,
  needsAttentionOnly: controlledNeedsAttention,
  onNeedsAttentionChange,
  onPageChange,
  onSelectMember,
  canViewTeam = false,
  isPreview = false,
  onViewAll = null,
  title = 'Team Report'
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [localNeedsAttention, setLocalNeedsAttention] = useState(false);
  const [showHowCalculated, setShowHowCalculated] = useState(false);
  const [deliverySort, setDeliverySort] = useState({ key: 'completed', dir: 'desc' });
  const [qaSort, setQaSort] = useState({ key: 'verified_closed', dir: 'desc' });
  const [localPage, setLocalPage] = useState(1);

  const isServerPaged = Boolean(pagination && onPageChange);
  const searchQuery = controlledSearch !== undefined ? controlledSearch : localSearch;
  const needsAttentionOnly = controlledNeedsAttention !== undefined ? controlledNeedsAttention : localNeedsAttention;

  const toggleSort = (setter, key) => {
    setter((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { key, dir: key === 'status' || key === 'name' ? 'asc' : 'desc' };
    });
  };

  const { deliveryMembers, qaMembers, attentionCount } = useMemo(() => {
    const q = isServerPaged ? '' : searchQuery.trim().toLowerCase();
    let attn = 0;

    const filtered = members.filter((m) => {
      const code = m.status?.code;
      if (code === 'needs_attention' || code === 'at_risk') attn++;
      if (q && !(m.name || '').toLowerCase().includes(q)) return false;
      if (!isServerPaged && needsAttentionOnly && code !== 'needs_attention' && code !== 'at_risk') return false;
      return true;
    });

    const deliv = filtered.filter((m) => !m.is_tester);
    const qa = filtered.filter((m) => Boolean(m.is_tester));

    return {
      deliveryMembers: sortMembers(deliv, deliverySort.key, deliverySort.dir),
      qaMembers: sortMembers(qa, qaSort.key, qaSort.dir),
      attentionCount: pagination?.attention_count ?? attn
    };
  }, [members, searchQuery, needsAttentionOnly, deliverySort, qaSort, isServerPaged, pagination]);

  if (!canViewTeam) return null;

  // Compact 5-row preview for Overview tab
  if (isPreview) {
    const previewRows = sortMembers(members, 'status', 'asc').slice(0, 5);
    return (
      <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-text-primary">{title}</h2>
              <Badge variant="outline" className="text-xs">{members.length} members</Badge>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              Top members needing attention across Delivery and QA
            </p>
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              <span>View team report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {previewRows.length === 0 ? (
          <div className="p-6 text-center text-xs text-text-muted">No team members in scope.</div>
        ) : (
          <div className="divide-y divide-border/60">
            {previewRows.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => onSelectMember(m)}
                className="w-full text-left px-4 sm:px-5 py-3 hover:bg-surface-elevated/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-text-primary truncate">{m.name}</span>
                      {m.is_tester && <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0">QA</Badge>}
                    </div>
                    <p className="text-[11px] text-text-muted truncate">{m.summary}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <StatusChip status={m.status} />
                  <ChevronRight className="w-4 h-4 text-text-muted" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Full Team tab: 20 per page via server-side pagination (with client fallback for unit tests)
  const pageSize = pagination?.limit || 20;
  const totalCount = pagination?.total ?? members.length;
  const totalPages = pagination?.total_pages ?? Math.max(1, Math.ceil(Math.max(deliveryMembers.length, qaMembers.length) / pageSize));
  const safePage = pagination?.page ?? Math.min(localPage, totalPages);
  const usePager = totalPages > 1;
  const sliceList = (list) => (isServerPaged ? list : (usePager ? list.slice((safePage - 1) * pageSize, safePage * pageSize) : list));
  const visibleDelivery = sliceList(deliveryMembers);
  const visibleQa = sliceList(qaMembers);
  const totalBadgeCount = pagination?.total_all_members ?? members.length;

  const handleToggleNeedsAttention = () => {
    const nextVal = !needsAttentionOnly;
    if (onNeedsAttentionChange) onNeedsAttentionChange(nextVal);
    else {
      setLocalNeedsAttention(nextVal);
      setLocalPage(1);
    }
  };

  const handleSearchInput = (val) => {
    if (onSearchChange) onSearchChange(val);
    else {
      setLocalSearch(val);
      setLocalPage(1);
    }
  };

  const handlePageChange = (nextPage) => {
    if (onPageChange) onPageChange(nextPage);
    else setLocalPage(nextPage);
  };

  return (
    <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-border space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-text-primary">{title}</h2>
              <Badge variant="outline" className="text-xs">
                {totalBadgeCount} {totalBadgeCount === 1 ? 'member' : 'members'}
              </Badge>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              Each person is measured on the work their role does — Delivery or QA / Testing.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={handleToggleNeedsAttention}
              aria-pressed={needsAttentionOnly}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                needsAttentionOnly
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35 font-semibold'
                  : 'bg-surface-elevated text-text-secondary border-border hover:text-text-primary'
              }`}
            >
              Needs attention only{attentionCount > 0 ? ` (${attentionCount})` : ''}
            </button>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                aria-label="Search team members by name"
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowHowCalculated((p) => !p)}
                aria-expanded={showHowCalculated}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs font-medium text-text-secondary hover:text-text-primary cursor-pointer whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                <span>How is this calculated?</span>
              </button>
            </div>
          </div>
        </div>

        {showHowCalculated && (
          <div className="p-3.5 rounded-lg bg-surface-elevated border border-border grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <p className="font-semibold text-text-primary">Delivery team</p>
              <p className="text-text-secondary"><strong>Assigned / Completed:</strong> Non-archived cards assigned to the member in the period (multi-assignee completions credit the person in card_completed_by).</p>
              <p className="text-text-secondary"><strong>Open / Overdue:</strong> Non-archived, non-done cards currently assigned to them.</p>
              <p className="text-text-secondary"><strong>Completion %:</strong> Shown when at least 3 items are in the period (otherwise n/a).</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-text-primary">QA / Testers</p>
              <p className="text-text-secondary"><strong>Raised for others:</strong> Distinct non-archived cards created or assigned to at least one other teammate in the period (self-only cards excluded).</p>
              <p className="text-text-secondary"><strong>Verified / Awaiting / Overdue:</strong> Raised cards that reached Done, are waiting in Review, or are open past due date.</p>
              <p className="text-text-secondary"><strong>Status chip:</strong> On track (0 overdue), Needs attention (1–2 overdue &le; 30% of open), At risk (3+ overdue or &gt; 30% of open), No work in period (neutral).</p>
            </div>
          </div>
        )}
      </div>

      {visibleDelivery.length === 0 && visibleQa.length === 0 ? (
        <div className="p-8 text-center">
          <Users className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-text-secondary">No team members match this filter</p>
          <p className="text-[11px] text-text-muted mt-0.5">Try clearing your search or turning off &ldquo;Needs attention only&rdquo;.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {/* DELIVERY TEAM GROUP */}
          {visibleDelivery.length > 0 && (
            <section aria-label="Delivery team">
              <div className="px-4 sm:px-5 py-2.5 bg-surface-elevated/60 border-b border-border flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                  Delivery team ({deliveryMembers.length})
                </h3>
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-elevated/30">
                      <SortTh label="Member" colKey="name" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} align="left" />
                      <SortTh label="Status" colKey="status" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                      <SortTh label="Assigned" colKey="assigned" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                      <SortTh label="Completed" colKey="completed" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                      <SortTh label="Open" colKey="open" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                      <SortTh label="Overdue" colKey="overdue" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                      <SortTh label="Completion" colKey="completion_pct" activeKey={deliverySort.key} onSort={(k) => toggleSort(setDeliverySort, k)} />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visibleDelivery.map((m) => (
                      <tr
                        key={m.id}
                        tabIndex={0}
                        onClick={() => onSelectMember(m)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectMember(m); } }}
                        className="hover:bg-surface-elevated/50 cursor-pointer transition-colors focus:outline-none focus:bg-surface-elevated"
                      >
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-text-primary truncate">{m.name}</span>
                                <span className="text-[11px] text-text-muted">· {m.role}</span>
                              </div>
                              <p className="text-[11px] text-text-muted truncate max-w-[320px]">{m.summary}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center"><StatusChip status={m.status} /></td>
                        <td className="py-3.5 px-3 text-center font-semibold text-text-primary">{formatNumber(m.metrics?.assigned)}</td>
                        <td className="py-3.5 px-3 text-center font-semibold text-emerald-700 dark:text-emerald-400">{formatNumber(m.metrics?.completed)}</td>
                        <td className="py-3.5 px-3 text-center text-text-secondary">{formatNumber(m.metrics?.open)}</td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={m.metrics?.overdue > 0 ? 'font-bold text-rose-600 dark:text-rose-400' : 'text-text-muted'}>
                            {formatNumber(m.metrics?.overdue)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center"><ProgressCell pct={m.metrics?.completion_pct} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border/60">
                {visibleDelivery.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => onSelectMember(m)}
                    className="w-full text-left p-4 hover:bg-surface-elevated/40 space-y-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text-primary truncate">{m.name}</p>
                          <p className="text-[11px] text-text-muted truncate">{m.role}</p>
                        </div>
                      </div>
                      <StatusChip status={m.status} />
                    </div>
                    <p className="text-[11px] text-text-muted">{m.summary}</p>
                    <div className="grid grid-cols-4 gap-2 text-center bg-surface-elevated/60 rounded-lg p-2 border border-border/60">
                      <div><span className="block text-[10px] text-text-muted">Assigned</span><span className="text-xs font-bold">{formatNumber(m.metrics?.assigned)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Completed</span><span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(m.metrics?.completed)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Open</span><span className="text-xs font-bold">{formatNumber(m.metrics?.open)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Overdue</span><span className={`text-xs font-bold ${m.metrics?.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>{formatNumber(m.metrics?.overdue)}</span></div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* QA / TESTERS GROUP (hidden if nobody is flagged) */}
          {visibleQa.length > 0 && (
            <section aria-label="QA / Testers">
              <div className="px-4 sm:px-5 py-2.5 bg-surface-elevated/60 border-b border-border flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                  QA / Testers ({qaMembers.length})
                </h3>
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-elevated/30">
                      <SortTh label="Member" colKey="name" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} align="left" />
                      <SortTh label="Status" colKey="status" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Raised for others" colKey="raised" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Verified/Closed" colKey="verified_closed" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Awaiting verification" colKey="awaiting_verification" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Assigned (Done)" colKey="own_tasks" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Open overdue" colKey="open_overdue" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                      <SortTh label="Resolution" colKey="resolution_pct" activeKey={qaSort.key} onSort={(k) => toggleSort(setQaSort, k)} />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {visibleQa.map((m) => (
                      <tr
                        key={m.id}
                        tabIndex={0}
                        onClick={() => onSelectMember(m)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectMember(m); } }}
                        className="hover:bg-surface-elevated/50 cursor-pointer transition-colors focus:outline-none focus:bg-surface-elevated"
                      >
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-text-primary truncate">{m.name}</span>
                                <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0">QA</Badge>
                                <span className="text-[11px] text-text-muted">· {m.role}</span>
                                {m.metrics?.own_tasks > 0 && (
                                  <span className="text-[10px] text-text-muted">· Own tasks: {m.metrics.own_tasks}</span>
                                )}
                              </div>
                              <p className="text-[11px] text-text-muted truncate max-w-[340px]">{m.summary}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center"><StatusChip status={m.status} /></td>
                        <td className="py-3.5 px-3 text-center font-semibold text-text-primary">{formatNumber(m.metrics?.raised)}</td>
                        <td className="py-3.5 px-3 text-center font-semibold text-emerald-700 dark:text-emerald-400">{formatNumber(m.metrics?.verified_closed)}</td>
                        <td className="py-3.5 px-3 text-center text-text-secondary">{formatNumber(m.metrics?.awaiting_verification)}</td>
                        <td className="py-3.5 px-3 text-center">
                          {m.metrics?.own_tasks > 0 ? (
                            <span className="font-semibold text-text-primary">
                              {formatNumber(m.metrics.own_tasks)}
                              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 ml-1">
                                ({formatNumber(m.metrics?.own_completed || 0)})
                              </span>
                            </span>
                          ) : (
                            <span className="text-text-muted">0</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={(m.metrics?.open_overdue || 0) + (m.metrics?.own_overdue || 0) > 0 ? 'font-bold text-rose-600 dark:text-rose-400' : 'text-text-muted'}>
                            {formatNumber((m.metrics?.open_overdue || 0) + (m.metrics?.own_overdue || 0))}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center"><ProgressCell pct={m.metrics?.resolution_pct} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border/60">
                {visibleQa.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => onSelectMember(m)}
                    className="w-full text-left p-4 hover:bg-surface-elevated/40 space-y-2.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={m.avatar_url} alt={m.name} name={m.name} size="sm" className="w-8 h-8 text-xs shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-semibold text-text-primary truncate">{m.name}</p>
                            <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0">QA</Badge>
                          </div>
                          <p className="text-[11px] text-text-muted truncate">
                            {m.role}{m.metrics?.own_tasks > 0 ? ` · Own tasks: ${m.metrics.own_tasks}` : ''}
                          </p>
                        </div>
                      </div>
                      <StatusChip status={m.status} />
                    </div>
                    <p className="text-[11px] text-text-muted">{m.summary}</p>
                    <div className="grid grid-cols-5 gap-1.5 text-center bg-surface-elevated/60 rounded-lg p-2 border border-border/60">
                      <div><span className="block text-[10px] text-text-muted">Raised</span><span className="text-xs font-bold">{formatNumber(m.metrics?.raised)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Verified</span><span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(m.metrics?.verified_closed)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Awaiting</span><span className="text-xs font-bold">{formatNumber(m.metrics?.awaiting_verification)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Assigned</span><span className="text-xs font-bold">{formatNumber(m.metrics?.own_completed || 0)}/{formatNumber(m.metrics?.own_tasks || 0)}</span></div>
                      <div><span className="block text-[10px] text-text-muted">Overdue</span><span className={`text-xs font-bold ${(m.metrics?.open_overdue || 0) + (m.metrics?.own_overdue || 0) > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-muted'}`}>{formatNumber((m.metrics?.open_overdue || 0) + (m.metrics?.own_overdue || 0))}</span></div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {usePager && totalPages > 1 && (
            <div className="px-4 sm:px-5 py-3 flex items-center justify-between text-xs text-text-muted bg-surface-elevated/30">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, totalCount)} of {totalCount} members · Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1 || loading}
                  onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                  className="p-1.5 rounded border border-border bg-surface disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages || loading}
                  onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
                  className="p-1.5 rounded border border-border bg-surface disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
