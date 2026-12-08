// client/src/components/DailyTracker/DelayReasonsSection.jsx
import React, { useState } from 'react';
import { AlertTriangle, Clock, CheckSquare, Square, Send, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { submitDailyTrackerDelayReasons } from '../../api/workspaces';
import { useToast } from '../ui/Toast';
import Spinner from '../ui/Spinner';

const ASSIGNEE_CHIPS = [
  { id: 'dependency', label: 'Waiting on dependency', template: 'Waiting on dependency / external input: ' },
  { id: 'scope', label: 'Scope increased', template: 'Scope increased / additional requirements: ' },
  { id: 'effort', label: 'Underestimated effort', template: 'Task took longer than estimated: ' },
  { id: 'reprioritized', label: 'Reprioritized', template: 'Reprioritized for higher-priority work: ' }
];

const ASSIGNER_CHIPS = [
  { id: 'review_backlog', label: 'Review backlog', template: 'Review backlog / queued for sign-off: ' },
  { id: 'qa_testing', label: 'Waiting on QA / testing', template: 'Waiting on QA / verification: ' },
  { id: 'stakeholder', label: 'Needs client / lead input', template: 'Waiting on stakeholder / client feedback: ' },
  { id: 'reprioritized', label: 'Reprioritized', template: 'Hold / reprioritized before final Done: ' }
];

function formatDelayBadge(card) {
  if (card.delay_trigger === 'due_date') {
    const d = card.days_late || 1;
    return `${d} working day${d === 1 ? '' : 's'} overdue`;
  }
  const w = card.working_days_in_stage || 0;
  return `${w} working day${w === 1 ? '' : 's'} in ${card.list_name || 'stage'}`;
}

function DelayGroup({
  title,
  subtitle,
  cards,
  chips,
  tone = 'amber',
  workspaceId,
  onSubmitted
}) {
  const toast = useToast();
  const [selectedIds, setSelectedIds] = useState([]);
  const [batchCategory, setBatchCategory] = useState('');
  const [batchText, setBatchText] = useState('');
  const [drafts, setDrafts] = useState({});
  const [savingMap, setSavingMap] = useState({});
  const [batchSaving, setBatchSaving] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (!cards || cards.length === 0) return null;

  const visibleCards = showAll ? cards : cards.slice(0, 3);
  const hiddenCount = Math.max(0, cards.length - 3);
  const allSelected = cards.length > 0 && selectedIds.length === cards.length;

  const toggleSelect = (cardId) => {
    setSelectedIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cards.map((c) => c.id));
    }
  };

  const applyChipToCard = (cardId, chip) => {
    setDrafts((prev) => {
      const cur = prev[cardId] || { category: '', text: '' };
      const isTemplateOrEmpty =
        !cur.text.trim() ||
        chips.some((c) => cur.text.trim() === c.template.trim());
      return {
        ...prev,
        [cardId]: {
          category: chip.id,
          text: isTemplateOrEmpty ? chip.template : cur.text
        }
      };
    });
  };

  const applyChipToBatch = (chip) => {
    setBatchCategory(chip.id);
    const isTemplateOrEmpty =
      !batchText.trim() ||
      chips.some((c) => batchText.trim() === c.template.trim());
    if (isTemplateOrEmpty) {
      setBatchText(chip.template);
    }
  };

  const handleSaveSingle = async (card) => {
    const draft = drafts[card.id] || { category: '', text: '' };
    const text = (draft.text || '').trim();
    if (text.length < 3) {
      toast.error('Please write a brief reason (at least 3 characters).');
      return;
    }

    setSavingMap((prev) => ({ ...prev, [card.id]: true }));
    try {
      await submitDailyTrackerDelayReasons(workspaceId, [
        {
          card_id: card.id,
          stage: card.stage,
          reason_category: draft.category || null,
          reason_text: text
        }
      ]);
      toast.success(`Delay reason saved for "${card.title}"`);
      setSelectedIds((prev) => prev.filter((id) => id !== card.id));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('daily-tracker-updated'));
      }
      if (onSubmitted) await onSubmitted();
    } catch (err) {
      toast.error(err?.message || 'Could not save delay reason');
    } finally {
      setSavingMap((prev) => ({ ...prev, [card.id]: false }));
    }
  };

  const handleSaveBatch = async () => {
    const text = batchText.trim();
    if (selectedIds.length === 0) return;
    if (text.length < 3) {
      toast.error('Please write a brief reason (at least 3 characters) for the selected cards.');
      return;
    }

    setBatchSaving(true);
    try {
      const items = selectedIds.map((cardId) => {
        const card = cards.find((c) => c.id === cardId);
        return {
          card_id: cardId,
          stage: card?.stage || 'execution',
          reason_category: batchCategory || null,
          reason_text: text
        };
      });
      await submitDailyTrackerDelayReasons(workspaceId, items);
      toast.success(`Saved delay reason for ${items.length} card${items.length > 1 ? 's' : ''}`);
      setSelectedIds([]);
      setBatchText('');
      setBatchCategory('');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('daily-tracker-updated'));
      }
      if (onSubmitted) await onSubmitted();
    } catch (err) {
      toast.error(err?.message || 'Could not save batch delay reasons');
    } finally {
      setBatchSaving(false);
    }
  };

  const containerTone =
    tone === 'purple'
      ? 'bg-purple-500/8 border-purple-500/30'
      : 'bg-amber-500/10 border-amber-500/30';
  const titleTone =
    tone === 'purple' ? 'text-purple-800 dark:text-purple-300' : 'text-amber-800 dark:text-amber-300';

  return (
    <div className={`p-3.5 rounded-xl border space-y-3 ${containerTone}`}>
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <div className={`text-xs font-bold flex items-center gap-1.5 ${titleTone}`}>
            {tone === 'purple' ? <ShieldAlert className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            <span>{title} ({cards.length})</span>
          </div>
          <p className="text-[11px] text-text-secondary mt-0.5">{subtitle}</p>
        </div>

        {cards.length >= 2 && (
          <button
            type="button"
            onClick={toggleSelectAll}
            className="px-2.5 py-1 rounded-lg bg-surface border border-border text-[11px] font-semibold text-text-primary hover:bg-surface-muted flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {allSelected ? <CheckSquare className="w-3.5 h-3.5 text-primary" /> : <Square className="w-3.5 h-3.5 text-text-muted" />}
            <span>{allSelected ? 'Deselect all' : 'Select all for batch'}</span>
          </button>
        )}
      </div>

      {/* Batch apply bar when 2+ cards selected */}
      {selectedIds.length >= 2 && (
        <div className="p-3 rounded-lg bg-surface border border-primary/40 space-y-2 shadow-2xs">
          <div className="text-xs font-bold text-primary">
            Apply one reason to {selectedIds.length} selected cards
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => applyChipToBatch(chip)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                  batchCategory === chip.id
                    ? 'bg-primary text-white border-primary'
                    : 'bg-app text-text-secondary border-border hover:border-primary/40'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
              placeholder="Required: explain the delay for selected cards..."
              maxLength={500}
              className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-app border border-border text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-primary"
            />
            <button
              type="button"
              disabled={batchSaving || batchText.trim().length < 3}
              onClick={handleSaveBatch}
              className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {batchSaving ? <Spinner size="xs" /> : <Send className="w-3 h-3" />}
              <span>Save for {selectedIds.length} cards</span>
            </button>
          </div>
        </div>
      )}

      {/* Individual cards */}
      <div className="space-y-2">
        {visibleCards.map((card) => {
          const draft = drafts[card.id] || { category: '', text: '' };
          const isSaving = Boolean(savingMap[card.id]);
          const isSelected = selectedIds.includes(card.id);

          return (
            <div key={card.id} className="p-2.5 rounded-lg bg-surface border border-border/80 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {cards.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => toggleSelect(card.id)}
                      aria-label={`Select ${card.title}`}
                      className="text-text-muted hover:text-primary cursor-pointer shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-primary" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  )}
                  <span className="text-xs font-bold text-text-primary truncate">{card.title}</span>
                  <span className="text-[11px] text-text-muted truncate">{card.board_title}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-danger/10 text-danger border border-danger/20 shrink-0">
                  <Clock className="w-3 h-3" />
                  {formatDelayBadge(card)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {chips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => applyChipToCard(card.id, chip)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                      draft.category === chip.id
                        ? 'bg-primary text-white border-primary'
                        : 'bg-app text-text-secondary border-border hover:border-primary/40'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  value={draft.text}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [card.id]: { ...(prev[card.id] || { category: '' }), text: e.target.value }
                    }))
                  }
                  placeholder="Required: write a brief reason for the delay..."
                  maxLength={500}
                  aria-label={`Delay reason for ${card.title}`}
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-app border border-border text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-primary"
                />
                <button
                  type="button"
                  disabled={isSaving || draft.text.trim().length < 3}
                  onClick={() => handleSaveSingle(card)}
                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? <Spinner size="xs" /> : <Send className="w-3 h-3" />}
                  <span>Save</span>
                </button>
              </div>
            </div>
          );
        })}

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="w-full py-1.5 rounded-lg bg-surface hover:bg-surface-muted border border-border/80 text-[11px] font-semibold text-primary flex items-center justify-center gap-1 cursor-pointer"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show fewer</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Show {hiddenCount} more late card{hiddenCount > 1 ? 's' : ''}</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default function DelayReasonsSection({
  workspaceId,
  assigneeCards = [],
  assignerCards = [],
  onSubmitted
}) {
  if ((!assigneeCards || assigneeCards.length === 0) && (!assignerCards || assignerCards.length === 0)) {
    return null;
  }

  return (
    <div className="space-y-3">
      <DelayGroup
        title="Overdue / Stale Tasks — Your Reason Needed (Assignee)"
        subtitle="Past due date or open > 5 working days in To Do / In Progress. Asked once per stage."
        cards={assigneeCards}
        chips={ASSIGNEE_CHIPS}
        tone="amber"
        workspaceId={workspaceId}
        onSubmitted={onSubmitted}
      />
      <DelayGroup
        title="Stuck in Review — Your Reason Needed (Assigner)"
        subtitle="These cards are in Review > 2 working days or past due date. Assignees are not asked for review delays."
        cards={assignerCards}
        chips={ASSIGNER_CHIPS}
        tone="purple"
        workspaceId={workspaceId}
        onSubmitted={onSubmitted}
      />
    </div>
  );
}
