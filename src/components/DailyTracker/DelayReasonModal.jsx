// client/src/components/DailyTracker/DelayReasonModal.jsx
import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, Send } from 'lucide-react';
import { Modal } from '../ui/Modal';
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

function formatStageLabel(stage) {
  if (stage === 'todo') return 'To Do';
  if (stage === 'in_progress') return 'In Progress';
  if (stage === 'review') return 'Review';
  if (stage === 'done') return 'Done';
  return stage || '';
}

export default function DelayReasonModal({ promptState, onClose, onSaved }) {
  const toast = useToast();
  const [category, setCategory] = useState('');
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCategory('');
    setText('');
    setSaving(false);
  }, [promptState?.card_id, promptState?.stage]);

  if (!promptState) return null;

  const isAssigner = promptState.responsible_role === 'assigner';
  const chips = isAssigner ? ASSIGNER_CHIPS : ASSIGNEE_CHIPS;

  const applyChip = (chip) => {
    setCategory(chip.id);
    const isTemplateOrEmpty =
      !text.trim() ||
      chips.some((c) => text.trim() === c.template.trim());
    if (isTemplateOrEmpty) {
      setText(chip.template);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      toast.error('Please write a brief reason for the delay (at least 3 characters).');
      return;
    }

    setSaving(true);
    try {
      await submitDailyTrackerDelayReasons(promptState.workspace_id, [
        {
          card_id: promptState.card_id,
          stage: promptState.stage,
          reason_category: category || null,
          reason_text: trimmed
        }
      ]);
      toast.success('Delay reason saved');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('daily-tracker-updated'));
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      toast.error(err?.message || 'Could not save delay reason');
    } finally {
      setSaving(false);
    }
  };

  const delayBadge =
    promptState.delay_trigger === 'due_date'
      ? `${promptState.days_late || 1} working day${(promptState.days_late || 1) === 1 ? '' : 's'} overdue`
      : `${promptState.working_days_in_stage || 0} working days in ${formatStageLabel(promptState.from_stage)}`;

  return (
    <Modal
      isOpen={Boolean(promptState)}
      onClose={onClose}
      title="Reason for Late Transition"
      description={`${promptState.card_title || `Card #${promptState.card_id}`} (${formatStageLabel(promptState.from_stage)} → ${formatStageLabel(promptState.to_stage)})`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-text-primary flex items-center gap-2 flex-wrap">
              <span>{isAssigner ? 'Assigner / Reviewer Reason Needed' : 'Assignee Reason Needed'}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-danger/10 text-danger border border-danger/20">
                <Clock className="w-3 h-3" />
                {delayBadge}
              </span>
            </div>
            <p className="text-text-secondary">
              {isAssigner
                ? 'This card took longer than expected in Review before moving out. Please add a quick reason.'
                : 'This card took longer than expected before moving to Review. Please add a quick reason.'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Quick tags (optional)
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => applyChip(chip)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  category === chip.id
                    ? 'bg-primary text-white border-primary'
                    : 'bg-app text-text-secondary border-border hover:border-primary/40'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-text-primary block">
            Delay Reason <span className="text-danger">*</span>
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Required: explain why this stage was delayed..."
            rows={3}
            maxLength={500}
            autoFocus
            className="w-full px-3 py-2 rounded-xl bg-app border border-border text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-primary resize-none"
          />
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>Asked once for this stage transition.</span>
            <span>{text.length}/500</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-muted border border-border text-xs font-semibold text-text-secondary cursor-pointer"
          >
            Skip for now
          </button>
          <button
            type="submit"
            disabled={saving || text.trim().length < 3}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? <Spinner size="xs" /> : <Send className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : 'Save reason'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
