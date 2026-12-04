import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Layers,
  Trash2,
  Pencil,
  ChevronDown,
  Eye
} from 'lucide-react';
import ProfilePreviewModal from '../components/shared/ProfilePreviewModal';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';
import { useToast } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { getWorkspaceMembers, removeWorkspaceMember } from '../api/workspaces';
import { usePermissions } from '../context/PermissionContext';
import { useSocket } from '../context/SocketProvider';

const PAGE_LIMIT = 20;

export default function MembersPage({ workspace, boards = [] }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { hasPermission, userRole, loading: permissionsLoading } = usePermissions();
  const socketContext = useSocket();
  const socket = socketContext?.socket;
  const originId = socketContext?.originId;

  const roleName = (typeof userRole === 'string' ? userRole : userRole?.name || workspace?.role_name || workspace?.role || '')?.toLowerCase();
  const isOwner = roleName === 'owner' || roleName === 'super admin' || (userRole?.is_system === 1 && (userRole?.rank >= 100 || userRole?.is_editable === 0));
  const canViewMembers = isOwner || hasPermission('member.view') || hasPermission('role.view') || hasPermission('member.invite') || hasPermission('member.remove') || hasPermission('member.assign_role');

  useEffect(() => {
    if (!permissionsLoading && userRole && !canViewMembers && workspace?.id) {
      toast.show('You do not have permission to view workspace members', 'error');
      navigate(`/w/${workspace.id}/home`, { replace: true });
    }
  }, [permissionsLoading, userRole, canViewMembers, workspace?.id, navigate, toast]);

  const canManage = hasPermission('member.assign_role') || hasPermission('member.remove') || isOwner || userRole?.name === 'Admin';
  const canRemove = hasPermission('member.remove') || isOwner || userRole?.name === 'Admin';

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedBoardsUserId, setExpandedBoardsUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [previewMember, setPreviewMember] = useState(null);

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Remove',
    variant: 'danger',
    onConfirm: () => {}
  });

  const loadMembers = async () => {
    if (!workspace?.id) return;
    setIsLoading(true);
    try {
      const data = await getWorkspaceMembers(workspace.id);
      setMembers(data.members || []);
    } catch (err) {
      toast.show(err.message || 'Failed to load workspace members', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    document.title = `${workspace?.name || 'Workspace'} - Workspace Members | TaskFlow`;
    setCurrentPage(1);
    setExpandedBoardsUserId(null);
    loadMembers();
  }, [workspace?.id]);

  useEffect(() => {
    if (!socket || !workspace?.id) return;
    socket.emit('join_workspace', { workspaceId: workspace.id });

    const onMemberAdded = ({ member, originId: senderOrigin }) => {
      if (senderOrigin && senderOrigin === originId) return;
      if (member) {
        setMembers((prev) => {
          if (prev.some((m) => m.id === member.id)) return prev;
          return [...prev, member];
        });
      }
    };

    const onMemberRemoved = ({ targetUserId, originId: senderOrigin }) => {
      if (senderOrigin && senderOrigin === originId) return;
      setMembers((prev) => prev.filter((m) => m.id !== targetUserId));
    };

    socket.on('workspace:member_added', onMemberAdded);
    socket.on('workspace:member_removed', onMemberRemoved);

    return () => {
      socket.off('workspace:member_added', onMemberAdded);
      socket.off('workspace:member_removed', onMemberRemoved);
    };
  }, [socket, workspace?.id, originId]);

  const handleRemove = (member) => {
    if (member.is_owner || member.role === 'Owner') {
      toast.show('Workspace Owner cannot be removed from the workspace.', 'warning');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Remove Member from Workspace',
      message: `Are you sure you want to remove "${member.name}" from ${workspace?.name || 'this workspace'}? They will lose access to all boards in this workspace.`,
      confirmText: 'Remove Member',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await removeWorkspaceMember(workspace.id, member.id);
          toast.show(`${member.name} removed from workspace`, 'success');
          setMembers((prev) => prev.filter((m) => m.id !== member.id));
        } catch (err) {
          toast.show(err.message || 'Failed to remove member', 'error');
        } finally {
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleEditMember = (member) => {
    if (!workspace?.id) return;
    navigate(`/w/${workspace.id}/company-members/${member.id}`);
  };

  const filteredMembers = useMemo(() => {
    if (!search.trim()) return members;
    const q = search.toLowerCase();
    return members.filter(
      (m) =>
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.role && m.role.toLowerCase().includes(q))
    );
  }, [members, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_LIMIT));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMembers = useMemo(() => {
    const start = (safePage - 1) * PAGE_LIMIT;
    return filteredMembers.slice(start, start + PAGE_LIMIT);
  }, [filteredMembers, safePage]);

  const totalWorkspaceBoards = useMemo(
    () => (boards || []).filter((b) => !b.is_archived && (!b.workspace_id || Number(b.workspace_id) === Number(workspace?.id))).length,
    [boards, workspace?.id]
  );

  const getRoleBadgeVariant = (role) => {
    const r = (role || '').toLowerCase();
    if (r.includes('owner') || r.includes('super')) return 'primary';
    if (r.includes('admin')) return 'info';
    if (r.includes('manager') || r.includes('lead')) return 'warning';
    return 'secondary';
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-app select-none text-left p-3.5 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Page Header (aligned with CompanyMembersPage) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold shadow-2xs">
                <Users className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-black text-text-primary tracking-tight">
                Workspace Members
              </h1>
            </div>
            <p className="text-sm text-text-muted">
              Viewing members assigned to <strong className="text-text-primary">{workspace?.name}</strong>.
            </p>
          </div>

          <Badge variant="outline" className="text-xs px-3 py-1.5 font-semibold w-fit">
            Total Members: {members.length}
          </Badge>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members by name, email, or role..."
              className="w-full pl-10 pr-4 py-2 bg-surface hover:bg-surface-hover focus:bg-surface border border-border focus:border-primary rounded-xl text-sm font-medium text-text-primary placeholder:text-text-muted outline-hidden transition-colors"
            />
          </div>
        </div>

        {/* Members Table (matches CompanyMembersPage: User | Role | Boards | Actions) */}
        <div className="bg-surface border border-border/80 rounded-2xl shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3">
              <Spinner size="lg" />
              <p className="text-xs font-semibold text-text-secondary">Loading workspace members...</p>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="py-16 text-center text-text-muted">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-semibold">No members found</p>
              {search && (
                <p className="text-xs text-text-muted mt-1">
                  No member matches "{search}"
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/60 bg-surface-muted/40 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Boards</th>
                    {canManage && <th className="py-3 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 text-sm">
                  {paginatedMembers.map((member) => {
                    const memberBoards = member.boards || [];
                    const boardCount = memberBoards.length;
                    const hasAllBoards = totalWorkspaceBoards > 0 && boardCount >= totalWorkspaceBoards;
                    const isExpanded = expandedBoardsUserId === member.id;

                    return (
                      <tr key={member.id} className="hover:bg-surface-muted/30 transition-colors">
                        {/* User: Avatar + Name + QA badge + Email */}
                        <td className="py-3.5 px-4 min-w-[220px]">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setPreviewMember(member)}
                              className="relative group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 rounded-full shrink-0 transition-transform duration-200 hover:scale-110 hover:ring-2 hover:ring-primary/60 hover:shadow-xs overflow-hidden"
                              title={`Click to preview ${member.name}'s profile photo`}
                              aria-label={`Preview ${member.name}'s profile picture`}
                            >
                              <Avatar
                                name={member.name}
                                src={member.avatar_url || member.avatar}
                                user={member}
                                size="sm"
                              />
                              <div className="absolute inset-0 rounded-full bg-primary/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                                <Eye className="w-3 h-3 drop-shadow-xs" />
                              </div>
                            </button>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-bold text-text-primary truncate">{member.name}</span>
                                {member.is_tester && (
                                  <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0 shrink-0">
                                    QA
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-text-muted block truncate">{member.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant={getRoleBadgeVariant(member.role)} className="font-bold text-xs">
                            {member.role || 'Team Member'}
                          </Badge>
                        </td>

                        {/* Boards: compact summary pill (e.g. "All 10 Boards" or "6 of 10 Boards") + click to expand board names */}
                        <td className="py-3.5 px-4 min-w-[180px]">
                          {boardCount === 0 ? (
                            <span className="text-xs text-text-muted italic">No boards assigned</span>
                          ) : (
                            <div className="space-y-2">
                              <button
                                type="button"
                                onClick={() => setExpandedBoardsUserId(isExpanded ? null : member.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                  hasAllBoards
                                    ? 'bg-primary-tint text-primary border-primary/25 hover:bg-primary/15'
                                    : 'bg-surface-muted text-text-secondary border-border/70 hover:bg-surface-elevated'
                                }`}
                                title={memberBoards.map((b) => b.name).join(', ')}
                              >
                                <Layers className={`w-3.5 h-3.5 shrink-0 ${hasAllBoards ? 'text-primary' : 'text-info'}`} />
                                <span>
                                  {hasAllBoards
                                    ? `All ${boardCount} ${boardCount === 1 ? 'Board' : 'Boards'}`
                                    : totalWorkspaceBoards > 0
                                      ? `${boardCount} of ${totalWorkspaceBoards} Boards`
                                      : `${boardCount} ${boardCount === 1 ? 'Board' : 'Boards'}`}
                                </span>
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                              </button>

                              {isExpanded && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5 max-w-md">
                                  {memberBoards.map((b) => (
                                    <span
                                      key={b.id}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface-elevated border border-border/60 text-text-secondary"
                                    >
                                      <Layers className="w-3 h-3 text-primary shrink-0" />
                                      <span>{b.name}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Actions: Edit & Remove (matches CompanyMembersPage) */}
                        {canManage && (
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleEditMember(member)}
                                leftIcon={<Pencil className="w-3.5 h-3.5" />}
                                className="text-xs font-semibold cursor-pointer shadow-2xs"
                                title={`Edit ${member.name}`}
                              >
                                Edit
                              </Button>

                              {canRemove && !member.is_owner && member.role !== 'Owner' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemove(member)}
                                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                                  className="text-xs font-semibold text-danger hover:text-danger hover:bg-danger-tint cursor-pointer"
                                  title={`Remove ${member.name} from workspace`}
                                >
                                  Remove
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && filteredMembers.length > 0 && (
            <Pagination
              page={safePage}
              totalPages={totalPages}
              total={filteredMembers.length}
              limit={PAGE_LIMIT}
              itemLabel="members"
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        variant={confirmDialog.variant}
        onConfirm={confirmDialog.onConfirm}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      <ProfilePreviewModal
        isOpen={Boolean(previewMember)}
        onClose={() => setPreviewMember(null)}
        member={previewMember}
      />
    </div>
  );
}
