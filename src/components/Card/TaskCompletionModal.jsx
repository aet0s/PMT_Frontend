import React, { useState, useEffect } from 'react';
import Modal from '../shared/Modal';
import { CheckCircle2, Link2, AlertCircle, Check, Users } from 'lucide-react';

export default function TaskCompletionModal({
  isOpen,
  onClose,
  card,
  onSubmit,
  isSubmitting = false,
  requireCompletedBy = false,
  requireOutcomeNote = true
}) {
  const [note, setNote] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState([]);
  const [error, setError] = useState(null);

  const assignees = Array.isArray(card?.members) ? card.members : [];
  const showCompletedBy = requireCompletedBy && assignees.length >= 2;

  // Initialize from card completion data
  useEffect(() => {
    if (!isOpen || !card) return;

    setNote(card.completion_note || '');
    setEvidenceUrl(card.completion_evidence_url || '');
    setSelectedAssigneeIds([]);
    setError(null);
  }, [isOpen, card]);

  if (!isOpen || !card) return null;

  const trimmedLength = note.trim().length;
  const isLengthValid = !requireOutcomeNote || trimmedLength >= 20;
  const isCompletedByValid = !showCompletedBy || selectedAssigneeIds.length > 0;
  const canSubmit = isLengthValid && isCompletedByValid && !isSubmitting;

  const toggleAssignee = (userId) => {
    const uid = Number(userId);
    setSelectedAssigneeIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;

    setError(null);
    try {
      await onSubmit({
        completion_note: note.trim() || undefined,
        completion_evidence_url: evidenceUrl.trim() || null,
        completed_by_user_ids: showCompletedBy ? selectedAssigneeIds : undefined
      });
    } catch (err) {
      setError(err?.message || 'Failed to complete task. Please try again.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5 text-text-primary">
          <div className="w-8 h-8 rounded-full bg-success-tint flex items-center justify-center shrink-0 text-success border border-success/30">
            <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-lg font-bold">
              {showCompletedBy && !requireOutcomeNote ? 'Select Who Completed This Task' : 'Task Completion Result'}
            </h3>
            <p className="text-xs text-text-secondary font-normal mt-0.5">
              {showCompletedBy && !requireOutcomeNote
                ? 'This card has multiple assignees — check one or more who completed the work'
                : 'Tasks open for more than 2 working days require an outcome summary'}
            </p>
          </div>
        </div>
      }
      maxWidth="max-w-lg"
      footer={
        <div className="flex items-center justify-between w-full gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-muted rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all cursor-pointer ${
              canSubmit
                ? 'bg-success text-white hover:bg-success/90 active:scale-[0.98]'
                : 'bg-surface-muted text-text-muted border border-border cursor-not-allowed opacity-60'
            }`}
          >
            {isSubmitting ? (
              <span>Saving...</span>
            ) : (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                Complete Task
              </>
            )}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        {/* Task Title Banner */}
        <div className="p-3 bg-surface-muted border border-border/70 rounded-xl flex items-start gap-2.5">
          <span className="text-xs font-mono font-bold text-text-muted shrink-0 mt-0.5">#{card.id}</span>
          <p className="text-sm font-semibold text-text-primary line-clamp-2 leading-snug">
            {card.title}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-danger-tint text-danger-text border border-danger/30 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Mandatory Multi-Assignee Completed-By Checklist */}
        {showCompletedBy && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-primary" />
                Completed by <span className="text-danger">*</span>
              </span>
              <span className={`text-xs font-bold ${isCompletedByValid ? 'text-success' : 'text-danger'}`}>
                {isCompletedByValid ? `✓ ${selectedAssigneeIds.length} selected` : 'Select at least 1 assignee'}
              </span>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {assignees.map((member) => {
                const uid = Number(member.id);
                const checked = selectedAssigneeIds.includes(uid);
                const initials = String(member.name || '?')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <label
                    key={uid}
                    className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-primary-tint/60 border-primary/50'
                        : 'bg-surface border-border hover:bg-surface-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAssignee(uid)}
                        className="w-4 h-4 rounded accent-primary cursor-pointer shrink-0"
                      />
                      <span className="w-7 h-7 rounded-full bg-primary-tint text-primary-text text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <span className="text-sm font-medium text-text-primary truncate">{member.name}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Outcome Note Textarea */}
        {requireOutcomeNote && (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="completion-outcome-note" className="text-xs font-bold text-text-primary">
                  One-line Result / Outcome <span className="text-danger">*</span>
                </label>
                <span
                  className={`text-xs font-bold transition-colors ${
                    isLengthValid ? 'text-success' : 'text-danger'
                  }`}
                >
                  {isLengthValid ? (
                    `✓ ${trimmedLength} characters`
                  ) : (
                    `${trimmedLength} / 20 chars minimum (${20 - trimmedLength} more needed)`
                  )}
                </span>
              </div>
              <textarea
                id="completion-outcome-note"
                rows={3}
                autoFocus={!showCompletedBy}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Completed verification and deployed the fix to staging successfully"
                className={`w-full p-3 bg-surface border rounded-xl text-sm text-text-primary placeholder:text-text-muted transition-all focus:outline-none focus:ring-2 ${
                  isLengthValid
                    ? 'border-border focus:border-success focus:ring-success/30'
                    : 'border-border-strong focus:border-danger focus:ring-danger/30'
                }`}
              />
            </div>

            {/* Evidence Link Input (Optional) */}
            <div className="space-y-1.5">
              <label htmlFor="completion-evidence-url" className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-text-muted" />
                Evidence / Reference Link <span className="text-text-muted font-normal">(Optional)</span>
              </label>
              <input
                id="completion-evidence-url"
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://github.com/... or PR / deployment URL"
                className="w-full px-3 py-2.5 bg-surface border border-border rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
