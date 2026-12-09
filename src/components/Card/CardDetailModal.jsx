import React, { useState, useEffect } from 'react';
import Modal from '../shared/Modal';
import CardHeader from './CardHeader';
import CardTitle from './CardTitle';
import QuickAddRow from './QuickAddRow';
import DescriptionEditor from './DescriptionEditor';
import AttachmentsSection from './AttachmentsSection';
import AttachmentPopover from './AttachmentPopover';
import ChecklistSection from './ChecklistSection';
import ChecklistPopover from './ChecklistPopover';
import LabelsPopover from './LabelsPopover';
import MembersPopover from './MembersPopover';
import CommentsActivitySidebar from './CommentsActivitySidebar';
import CopyCardModal from './CopyCardModal';
import DatePicker from '../shared/DatePicker';
import LabelPill from '../shared/LabelPill';
import Avatar from '../shared/Avatar';
import { formatShortDateTime, formatDate, getServerNow } from '../../lib/dateFormat';
import { CalendarRange, Calendar, ShieldAlert, CheckCircle2, ExternalLink } from 'lucide-react';
import QuickCheckinModal from '../DailyTracker/QuickCheckinModal';
import TaskCompletionModal from './TaskCompletionModal';
import { useToast } from '../ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { usePermissions } from '../../context/PermissionContext';
import { useSocket } from '../../context/SocketProvider';
import { getBoardWorkspaceMembers } from '../../api/boards';

export default function CardDetailModal({
  isOpen,
  onClose,
  card,
  workspaces = [],
  currentWorkspaceId,
  currentBoardId,
  boardLists = [],
  boardMembers = [],
  boardLabels = [],
  boardActivity = [],
  onUpdateCard,
  onDeleteCard,
  onMoveList,
  onToggleLabel,
  onToggleMember,
  onToggleAssigner,
  onAddComment,
  onDeleteComment,
  onAddChecklist,
  onDeleteChecklist,
  onAddChecklistItem,
  onUpdateChecklistItem,
  onDeleteChecklistItem,
  onUploadAttachment,
  onAddLinkAttachment,
  onDeleteAttachment,
  onCreateBoardLabel,
  onDeleteBoardLabel,
  onCopyCard,
  highlightCommentId = null,
  onCommentCountChange,
  onCommentAdded,
  onCommentUpdated,
  onCommentDeleted
}) {
  const toast = useToast();
  const { user } = useAuth();
  const { userRole, hasPermission } = usePermissions();
  const [activePopover, setActivePopover] = useState(null);
  const [activeAnchorRef, setActiveAnchorRef] = useState(null);
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [assignerCandidates, setAssignerCandidates] = useState(null);

  useEffect(() => {
    if (!isOpen || !currentBoardId) return;
    let cancelled = false;
    getBoardWorkspaceMembers(currentBoardId)
      .then((res) => {
        if (cancelled) return;
        const list = (res?.members || []).filter((m) => {
          const roleLower = String(m.workspace_role || '').toLowerCase();
          return m.has_access && !['viewer', 'guest'].includes(roleLower);
        });
        setAssignerCandidates(list);
      })
      .catch(() => {
        if (!cancelled) setAssignerCandidates(null);
      });
    return () => { cancelled = true; };
  }, [isOpen, currentBoardId]);
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState(highlightCommentId ? 'comments' : 'details');

  const { socket } = useSocket() || {};
  const effectiveBoardId = card?.board_id || currentBoardId;

  // Ensure socket joins the board room so all card events (comments, replies, checklists) update in real-time
  useEffect(() => {
    if (!socket || !isOpen || !effectiveBoardId) return;
    const bId = Number(effectiveBoardId);
    socket.emit('join_board', { boardId: bId });

    const handleReconnect = () => {
      socket.emit('join_board', { boardId: bId });
    };

    socket.on('connect', handleReconnect);
    return () => {
      socket.off('connect', handleReconnect);
    };
  }, [socket, isOpen, effectiveBoardId]);

  useEffect(() => {
    if (highlightCommentId) {
      setMobileTab('comments');
    }
  }, [highlightCommentId]);

  if (!card) return null;

  const userRank = Number(userRole?.rank || 30);
  const roleName = String(userRole?.name || '').toLowerCase().trim();
  const isOwnerUser = Boolean(
    user?.is_company_owner ||
    user?.is_owner ||
    String(user?.role || '').toLowerCase() === 'owner' ||
    String(userRole?.name || '').toLowerCase() === 'owner' ||
    userRank >= 100
  );
  const isTopLevel = isOwnerUser || userRank >= 50 || [
    'owner',
    'super admin',
    'admin',
    'project manager',
    'project lead',
    'pm',
    'team lead',
    'team leader',
    'tl',
    'lead'
  ].includes(roleName);
  const isCreator = user && card.created_by && Number(card.created_by) === Number(user.id);
  const isAssignee = user && (card.members || []).some((m) => Number(m.id) === Number(user.id));
  const isAssigner = user && (card.assigners || []).some((a) => Number(a.id) === Number(user.id));
  const canModifyCard = isTopLevel || isCreator || isAssignee || isAssigner;
  const canCompleteCard = isTopLevel || isAssigner;
  const canManageAssigners = isTopLevel || isAssigner || isCreator;

  const resolveRoleRank = (name, explicitRank = 30) => {
    let rank = Number(explicitRank || 30);
    const norm = String(name || '').toLowerCase().trim();
    if (norm === 'owner' || norm === 'super admin') rank = 100;
    else if (norm === 'admin') rank = Math.max(rank, 80);
    else if (norm === 'project manager' || norm === 'project lead' || norm === 'pm') rank = Math.max(rank, 60);
    else if (norm === 'team lead' || norm === 'team leader' || norm === 'tl' || norm === 'lead') rank = Math.max(rank, 50);
    return rank;
  };
  const callerEffectiveRank = isOwnerUser ? 100 : resolveRoleRank(roleName, userRank);
  const hasExplicitAssigners = (card.assigners || []).length > 0;
  const isEffectiveAssigner = isAssigner || (!hasExplicitAssigners && isCreator);
  const canEditDescription = (() => {
    if (isOwnerUser || isEffectiveAssigner) return true;
    const referenceIds = hasExplicitAssigners
      ? (card.assigners || []).map((a) => Number(a.id))
      : (card.created_by ? [Number(card.created_by)] : []);
    if (!assignerCandidates) {
      return isTopLevel && !isAssignee;
    }
    let maxAssignerRank = 30;
    for (const refId of referenceIds) {
      const member = assignerCandidates.find((m) => Number(m.id) === refId);
      if (member) {
        const r = resolveRoleRank(member.workspace_role || member.role_name, member.role_rank || member.rank);
        if (r > maxAssignerRank) maxAssignerRank = r;
      }
    }
    return callerEffectiveRank > maxAssignerRank;
  })();

  const handleOpenDates = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('dates');
  };

  const handleOpenLabels = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('labels');
  };

  const handleOpenMembers = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('members');
  };

  const handleOpenAssigners = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('assigners');
  };

  const handleOpenChecklist = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('checklist');
  };

  const handleOpenAttachment = (anchorRef) => {
    setActiveAnchorRef(anchorRef);
    setActivePopover('attachment');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={false}
      size="xl"
      className="max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:rounded-none max-sm:border-none sm:h-[88vh] sm:max-h-[90vh]"
      bodyClassName="p-0 flex flex-col flex-1 overflow-hidden"
    >
      <div className="flex flex-col h-full w-full overflow-hidden bg-surface select-text">
        {/* Card Header (List dropdown, overflow menu, single close X) */}
        <div className="px-4 sm:px-6 pt-3.5 shrink-0 bg-surface">
          <CardHeader
            card={card}
            boardLists={boardLists}
            onMoveList={(listId) => onMoveList(card.id, listId)}
            onArchiveCard={async () => {
              await onUpdateCard(card.id, { is_archived: true });
              onClose();
            }}
            onCopyCard={() => setIsCopyModalOpen(true)}
            onDeleteCard={() => {
              onDeleteCard(card.id);
              onClose();
            }}
            onClose={onClose}
            canModify={canModifyCard}
            canComplete={canCompleteCard}
          />
        </div>

        {!canModifyCard && (
          <div className="mx-4 sm:mx-6 mt-3 px-3.5 py-2.5 rounded-xl bg-warning-tint border border-warning/30 text-warning-text text-xs flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0 text-warning" />
            <span>Members can only edit cards they created, are assigned to, or are assigners of. You have view and comment access to this card.</span>
          </div>
        )}

        {/* Responsive Mobile / Tablet Tab Selector (< lg) */}
        <div className="lg:hidden flex items-center border-b border-border bg-surface shrink-0 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileTab('details')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              mobileTab === 'details'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Task Details
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('comments')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              mobileTab === 'comments'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            <span>Activity & Comments</span>
            {(card.comments_count || 0) > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-primary/10 text-primary rounded-full font-bold">
                {card.comments_count}
              </span>
            )}
          </button>
        </div>

        {/* Dual Panels on Desktop (lg:) / Tabbed Single Panel on Smaller Viewports */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
          {/* Card Details Panel */}
          <div className={`flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 lg:border-r border-border min-h-0 ${
            mobileTab === 'details' ? 'block' : 'hidden lg:block'
          }`}>
            {/* Compact Top Dates Bar — Start, Due, and all 4 Stage Dates in single-line pills */}
            {(() => {
              const now = getServerNow();
              const due = card.due_date ? new Date(card.due_date) : null;
              const isOverdue = due && due < now && !card.is_complete;
              const isDueSoon = due && due - now < 24 * 60 * 60 * 1000 && due >= now && !card.is_complete;
              const currentList = (boardLists || []).find((l) => Number(l.id) === Number(card.list_id));
              const currentListName = String(currentList?.name || card.list_name || '').trim().toLowerCase();
              const isCurrentlyTodo = ['to do', 'todo', 'to-do', 'backlog'].includes(currentListName);
              const todoDate = card.todo_at || (isCurrentlyTodo ? card.created_at : null);

              const stageItems = [
                { key: 'todo', label: 'To Do', val: todoDate, dot: 'var(--color-status-todo, #64748b)' },
                { key: 'in_progress', label: 'In Progress', val: card.in_progress_at, dot: 'var(--color-status-in-progress, #3b82f6)' },
                { key: 'review', label: 'Review', val: card.review_at, dot: 'var(--color-status-review, #f59e0b)' },
                { key: 'done', label: 'Done', val: card.completed_at, dot: 'var(--color-status-done, #10b981)', isDone: true }
              ];

              return (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {card.start_date && (
                    <div
                      title={`Start: ${formatDate(card.start_date)}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface-muted text-text-primary border border-border whitespace-nowrap"
                    >
                      <CalendarRange className="w-3 h-3 text-primary shrink-0" />
                      <span className="text-text-muted">Start</span>
                      <span className="font-semibold tabular-nums">{formatShortDateTime(card.start_date)}</span>
                    </div>
                  )}
                  {card.due_date && (
                    <div
                      title={`Due: ${formatDate(card.due_date)}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${
                        card.is_complete
                          ? 'bg-success-tint text-success-text border-success/40'
                          : isOverdue
                          ? 'bg-danger-tint text-danger-text border-danger/40'
                          : isDueSoon
                          ? 'bg-warning-tint text-warning-text border-warning/40'
                          : 'bg-surface-muted text-text-primary border-border'
                      }`}
                    >
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span className="opacity-75">Due</span>
                      <span className="font-semibold tabular-nums">{formatShortDateTime(card.due_date)}</span>
                    </div>
                  )}
                  {stageItems.map((s) => (
                    <div
                      key={s.key}
                      title={s.val ? `${s.label}: ${formatDate(s.val)}` : `${s.label}: Not recorded`}
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${
                        s.isDone && s.val
                          ? 'bg-success-tint text-success-text border-success/40'
                          : 'bg-surface-muted/70 text-text-primary border-border'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.dot }}
                      />
                      <span className={s.isDone && s.val ? 'opacity-80' : 'text-text-muted'}>{s.label}</span>
                      <span className={s.val ? 'font-semibold tabular-nums' : 'text-text-muted'}>
                        {s.val ? formatShortDateTime(s.val) : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Card Title & Complete Checkbox */}
            <CardTitle
              card={card}
              canModify={canModifyCard}
              canComplete={canCompleteCard}
              onUpdateTitle={(title) => onUpdateCard(card.id, { title })}
              onToggleComplete={(is_complete) => onUpdateCard(card.id, { is_complete })}
            />

            {/* Task Completion Outcome Banner */}
            {(card.is_complete || card.completion_note) && (
              <div className="p-3.5 bg-success-tint/25 border border-success/40 rounded-xl space-y-1.5 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-success-text uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-success stroke-[2.5]" />
                    <span>Completion Outcome</span>
                  </div>
                  {canCompleteCard && (
                    <button
                      type="button"
                      onClick={() => setIsCompletionModalOpen(true)}
                      className="text-xs text-primary font-bold hover:underline cursor-pointer"
                    >
                      {card.completion_note ? 'Edit Outcome' : 'Add Outcome Note'}
                    </button>
                  )}
                </div>
                {card.completion_note ? (
                  <p className="text-sm font-medium text-text-primary leading-relaxed break-words">
                    {card.completion_note}
                  </p>
                ) : (
                  <p className="text-xs text-text-muted italic">
                    No outcome summary recorded.
                  </p>
                )}
                {card.completion_evidence_url && (
                  <a
                    href={card.completion_evidence_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline break-all pt-0.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{card.completion_evidence_url}</span>
                  </a>
                )}
              </div>
            )}

            {/* Quick Add Row */}
            <QuickAddRow
              onOpenLabels={handleOpenLabels}
              onOpenDates={handleOpenDates}
              onOpenChecklist={handleOpenChecklist}
              onOpenAttachment={handleOpenAttachment}
              onOpenMembers={handleOpenMembers}
              onOpenAssigners={handleOpenAssigners}
              onOpenCheckin={() => setIsCheckinModalOpen(true)}
              canModify={canModifyCard}
              canManageAssigners={canManageAssigners}
            />

            {/* Rendered Selected Labels, Assigners & Assignees */}
            {((card.labels && card.labels.length > 0) || (card.assigners && card.assigners.length > 0) || (card.members && card.members.length > 0)) && (
              <div className="flex flex-wrap items-center gap-6 p-3 bg-surface-muted border border-border rounded-xl">
                {card.labels && card.labels.length > 0 && (
                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                      Labels
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {card.labels.map((l) => (
                        <LabelPill key={l.id} name={l.name} color={l.color} size="sm" />
                      ))}
                    </div>
                  </div>
                )}

                {card.assigners && card.assigners.length > 0 && (
                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                      Assigners
                    </span>
                    <div className="flex items-center gap-1.5">
                      {card.assigners.map((a) => (
                        <Avatar key={a.id} name={a.name} email={a.email} src={a.avatar_url || a.avatar} user={a} size="sm" />
                      ))}
                    </div>
                  </div>
                )}

                {card.members && card.members.length > 0 && (
                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                      Assignees
                    </span>
                    <div className="flex items-center gap-1.5">
                      {card.members.map((m) => (
                        <Avatar key={m.id} name={m.name} email={m.email} src={m.avatar_url || m.avatar} user={m} size="sm" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Rich Text Description (Tiptap) */}
            <DescriptionEditor
              cardId={card.id}
              cardTitle={card.title}
              initialValue={card.description}
              onSave={(description) => onUpdateCard(card.id, { description })}
              canModify={canEditDescription}
            />

            {/* Attachments Section */}
            <AttachmentsSection
              attachments={card.attachments || []}
              onDeleteAttachment={onDeleteAttachment}
            />

            {/* Checklists Section */}
            <ChecklistSection
              checklists={card.checklists || []}
              onDeleteChecklist={onDeleteChecklist}
              onAddChecklistItem={onAddChecklistItem}
              onUpdateChecklistItem={onUpdateChecklistItem}
              onDeleteChecklistItem={onDeleteChecklistItem}
              canModify={canModifyCard}
            />
          </div>

          {/* Right Independent Scroll Panel (Comments & Activity Feed) */}
          <div className={`w-full lg:w-96 overflow-y-auto p-4 sm:p-6 space-y-6 shrink-0 bg-surface border-t lg:border-t-0 border-border min-h-0 ${
            mobileTab === 'comments' ? 'block' : 'hidden lg:block'
          }`}>
            <CommentsActivitySidebar
              card={card}
              boardActivity={boardActivity}
              boardMembers={boardMembers}
              highlightCommentId={highlightCommentId}
              onCommentCountChange={onCommentCountChange}
              onCommentAdded={onCommentAdded}
              onCommentUpdated={onCommentUpdated}
              onCommentDeleted={onCommentDeleted}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
            />
          </div>
        </div>
      </div>

      {/* Portal Popovers anchored dynamically */}
      <DatePicker
        isOpen={activePopover === 'dates'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        startDate={card.start_date}
        dueDate={card.due_date}
        onChange={({ startDate, dueDate }) =>
          onUpdateCard(card.id, { start_date: startDate, due_date: dueDate })
        }
      />

      <LabelsPopover
        isOpen={activePopover === 'labels'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        cardLabels={card.labels || []}
        boardLabels={boardLabels}
        onToggleLabel={(labelId) => onToggleLabel(card.id, labelId)}
        onCreateBoardLabel={onCreateBoardLabel}
        onDeleteBoardLabel={onDeleteBoardLabel}
      />

      <MembersPopover
        isOpen={activePopover === 'assigners'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        title="Assigners"
        searchPlaceholder="Search assigners (Owner, Admin, PM, TL, Member)..."
        cardMembers={card.assigners || []}
        boardMembers={assignerCandidates || boardMembers}
        onToggleMember={(userId) => onToggleAssigner && onToggleAssigner(card.id, userId)}
        canManageAll={canManageAssigners}
        currentUserId={user?.id}
        cardAssigners={card.assigners || []}
      />

      <MembersPopover
        isOpen={activePopover === 'members'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        title="Assignees"
        searchPlaceholder="Search assignees..."
        cardMembers={card.members || []}
        boardMembers={boardMembers}
        onToggleMember={(userId) => onToggleMember(card.id, userId)}
        canManageAll={canManageAssigners}
        currentUserId={user?.id}
        cardAssigners={card.assigners || []}
      />

      <ChecklistPopover
        isOpen={activePopover === 'checklist'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        onAddChecklist={(title, items) => onAddChecklist(card.id, title, items)}
      />

      <AttachmentPopover
        isOpen={activePopover === 'attachment'}
        onClose={() => setActivePopover(null)}
        anchorRef={activeAnchorRef}
        onUploadFile={(file) => onUploadAttachment(card.id, file)}
        onAddLink={(link_url, display_name) => onAddLinkAttachment(card.id, link_url, display_name)}
      />

      <CopyCardModal
        isOpen={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        card={card}
        workspaces={workspaces}
        currentWorkspaceId={currentWorkspaceId}
        currentBoardId={currentBoardId}
        onCopyCard={onCopyCard}
      />

      {isCheckinModalOpen && (
        <QuickCheckinModal
          isOpen={isCheckinModalOpen}
          onClose={() => setIsCheckinModalOpen(false)}
          card={card}
          workspaceId={currentWorkspaceId}
          onSuccess={() => {
            setIsCheckinModalOpen(false);
          }}
        />
      )}

      {isCompletionModalOpen && (
        <TaskCompletionModal
          isOpen={isCompletionModalOpen}
          onClose={() => setIsCompletionModalOpen(false)}
          card={card}
          onSubmit={async ({ completion_note, completion_evidence_url }) => {
            await onUpdateCard(card.id, {
              is_complete: true,
              completion_note,
              completion_evidence_url
            });
            setIsCompletionModalOpen(false);
            toast.success('Completion outcome updated');
          }}
        />
      )}
    </Modal>
  );
}
