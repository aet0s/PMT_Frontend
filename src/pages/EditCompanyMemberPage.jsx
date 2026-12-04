import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Shield,
  Briefcase,
  Layers,
  KeyRound,
  Activity,
  Trash2,
  Mail,
  Eye,
  EyeOff,
  Check,
  Search,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
  Lock
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import { apiFetch } from '../api/client';
import { formatDate } from '../lib/dateFormat';
import {
  getCompanyMembers,
  updateCompanyMemberRole,
  assignCompanyMemberWorkspaces,
  assignCompanyMemberBoards,
  removeCompanyMember,
  updateCompanyMemberCredentials,
  updateCompanyMemberTester
} from '../api/workspaces';
import { usePermissions } from '../context/PermissionContext';

const VALID_TABS = ['info', 'role', 'access', 'security', 'audit', 'delete'];

const AUDIT_CATEGORIES = [
  { id: 'all', label: 'All Activity' },
  { id: 'tasks', label: 'Tasks & Checklists' },
  { id: 'comments', label: 'Comments' },
  { id: 'boards', label: 'Boards & Lists' },
  { id: 'auth', label: 'Auth & Security' },
  { id: 'members', label: 'Members & Roles' }
];

function getRoleBadgeVariant(roleName) {
  const r = (roleName || '').toLowerCase();
  if (r.includes('owner') || r.includes('super')) return 'primary';
  if (r.includes('admin')) return 'info';
  if (r.includes('manager') || r.includes('lead')) return 'warning';
  return 'secondary';
}

export default function EditCompanyMemberPage({ workspace, workspaces = [], boards = [], memberId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const { hasPermission, userRole, loading: permissionsLoading } = usePermissions();

  const targetId = Number(memberId);
  const roleName = (typeof userRole === 'string' ? userRole : userRole?.name || workspace?.role_name || workspace?.role || '')?.toLowerCase();
  const isOwner = roleName === 'owner' || roleName === 'super admin' || (userRole?.is_system === 1 && (userRole?.rank >= 100 || userRole?.is_editable === 0));
  const canManage = hasPermission('member.assign_role') || hasPermission('member.remove') || isOwner || userRole?.name === 'Admin';
  const canRemove = hasPermission('member.remove') || isOwner || userRole?.name === 'Admin';

  // Persist active tab in URL (?tab=...) so browser refresh keeps the exact same tab active
  const urlTab = searchParams.get('tab');
  const activeTab = VALID_TABS.includes(urlTab) ? urlTab : 'info';

  const handleTabChange = (nextTab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', nextTab);
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    if (!permissionsLoading && userRole && !canManage && workspace?.id) {
      toast.show('You do not have permission to edit members', 'error');
      navigate(`/w/${workspace.id}/company-members`, { replace: true });
    }
  }, [permissionsLoading, userRole, canManage, workspace?.id, navigate, toast]);

  const navState = location.state || {};
  const [member, setMember] = useState(navState.member && Number(navState.member.id) === targetId ? navState.member : null);
  const [allWorkspaces, setAllWorkspaces] = useState(navState.workspaces || workspaces || []);
  const [allBoards, setAllBoards] = useState(navState.boards || boards || []);
  const [roles, setRoles] = useState(navState.roles || []);
  const [loading, setLoading] = useState(!navState.member);

  // Role & Tester state
  const [editRoleId, setEditRoleId] = useState('');
  const [savingRole, setSavingRole] = useState(false);

  // Workspaces & Boards state
  const [editWsIds, setEditWsIds] = useState([]);
  const [editBoardIds, setEditBoardIds] = useState([]);
  const [accessSearch, setAccessSearch] = useState('');
  const [wsFilterTab, setWsFilterTab] = useState('all');
  const [expandedWsIds, setExpandedWsIds] = useState(new Set());
  const [savingAccess, setSavingAccess] = useState(false);

  // Security / Reset Password state
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [editMustChangePassword, setEditMustChangePassword] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Audit tab state
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [debouncedAuditSearch, setDebouncedAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState('all');
  const [auditPage, setAuditPage] = useState(1);
  const [auditPagination, setAuditPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });

  // Delete / Remove confirmation
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  const hydrateFromMember = useCallback((m, rolesList) => {
    if (!m) return;
    setMember(m);
    setEditEmail(m.email || '');
    setEditPassword('');
    setConfirmPassword('');
    setShowEditPassword(false);
    setShowConfirmPassword(false);
    setEditMustChangePassword(false);
    const existingRoleId = m.workspaces?.[0]?.role_id || (rolesList.find((r) => r.name === m.role)?.id || '');
    setEditRoleId(existingRoleId ? String(existingRoleId) : '');
    const wsIds = (m.workspaces || []).map((w) => w.id);
    setEditWsIds(wsIds);
    setEditBoardIds((m.boards || []).map((b) => b.id));
    setExpandedWsIds(new Set(wsIds));
  }, []);

  // Load member & org metadata (supports direct URL load and browser refresh)
  const loadMemberData = useCallback(async () => {
    if (!workspace?.id || !targetId) return;
    setLoading(true);
    try {
      let page = 1;
      let found = null;
      let latestRoles = [];
      let totalPages = 1;

      while (page <= totalPages && !found) {
        const data = await getCompanyMembers(workspace.id, { page, limit: 100 });
        if (data.workspaces) setAllWorkspaces(data.workspaces);
        if (data.boards) setAllBoards(data.boards);
        if (data.roles) {
          setRoles(data.roles);
          latestRoles = data.roles;
        }
        found = (data.members || []).find((m) => Number(m.id) === targetId) || null;
        totalPages = data.pagination?.totalPages || 1;
        page += 1;
      }

      if (!found) {
        toast.show('Member not found', 'error');
        navigate(`/w/${workspace.id}/company-members`, { replace: true });
        return;
      }
      hydrateFromMember(found, latestRoles);
    } catch (err) {
      toast.show(err?.message || 'Failed to load member details', 'error');
    } finally {
      setLoading(false);
    }
  }, [workspace?.id, targetId, hydrateFromMember, navigate, toast]);

  useEffect(() => {
    if (navState.member && Number(navState.member.id) === targetId) {
      hydrateFromMember(navState.member, navState.roles || []);
      // Refresh in background so roles/workspaces/boards are always up to date
      loadMemberData();
    } else {
      loadMemberData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace?.id, targetId]);

  useEffect(() => {
    if (member?.name) {
      document.title = `Edit ${member.name} | TaskFlow`;
    } else {
      document.title = 'Edit Member | TaskFlow';
    }
  }, [member?.name]);

  // Debounce audit search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedAuditSearch(auditSearch.trim());
      setAuditPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [auditSearch]);

  const loadAudit = useCallback(async (targetPage = auditPage) => {
    if (!targetId) return;
    setAuditLoading(true);
    try {
      const qParams = new URLSearchParams();
      qParams.set('user_id', String(targetId));
      qParams.set('page', String(targetPage));
      qParams.set('limit', '20');
      if (workspace?.id) qParams.set('workspace_id', String(workspace.id));
      if (debouncedAuditSearch) qParams.set('search', debouncedAuditSearch);
      if (auditCategory !== 'all') qParams.set('category', auditCategory);

      const res = await apiFetch(`/api/auth/activity?${qParams.toString()}`).catch(() => ({
        events: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 }
      }));

      const events = res.events || res.logs || res.activities || [];
      setAuditLogs(events);
      if (res.pagination) {
        setAuditPagination({
          page: res.pagination.page || targetPage,
          limit: res.pagination.limit || 20,
          total: res.pagination.total || 0,
          totalPages: res.pagination.totalPages || Math.ceil((res.pagination.total || 0) / (res.pagination.limit || 20)) || 1
        });
      } else {
        setAuditPagination({
          page: targetPage,
          limit: 20,
          total: events.length,
          totalPages: Math.ceil(events.length / 20) || 1
        });
      }
    } catch {
      toast.show('Failed to load member audit log', 'error');
    } finally {
      setAuditLoading(false);
    }
  }, [targetId, workspace?.id, debouncedAuditSearch, auditCategory, auditPage, toast]);

  useEffect(() => {
    if (activeTab === 'audit' && targetId) {
      loadAudit(auditPage);
    }
  }, [activeTab, targetId, auditPage, loadAudit]);

  // Handlers: Role & Tester/QA
  const handleSaveRole = async () => {
    if (!member || !editRoleId) return;
    setSavingRole(true);
    try {
      await updateCompanyMemberRole(workspace.id, member.id, Number(editRoleId));
      const newRoleObj = roles.find((r) => String(r.id) === String(editRoleId));
      setMember((prev) => prev ? { ...prev, role: newRoleObj?.name || prev.role } : prev);
      toast.show(`Role updated for ${member.name}`, 'success');
    } catch (err) {
      toast.show(err?.message || 'Failed to update role', 'error');
    } finally {
      setSavingRole(false);
    }
  };

  const handleToggleTester = async () => {
    if (!isOwner || !workspace?.id || !member) return;
    const nextVal = !member.is_tester;
    setMember((prev) => prev ? { ...prev, is_tester: nextVal } : prev);
    try {
      await updateCompanyMemberTester(workspace.id, member.id, nextVal);
      toast.show(
        nextVal ? `${member.name} marked as Tester / QA` : `${member.name} removed from Tester / QA`,
        'success'
      );
    } catch (err) {
      setMember((prev) => prev ? { ...prev, is_tester: !nextVal } : prev);
      toast.show(err?.message || 'Failed to update Tester / QA flag', 'error');
    }
  };

  // Handlers: Workspaces & Boards
  const handleToggleWorkspace = (wsId) => {
    setEditWsIds((prev) => {
      if (prev.includes(wsId)) {
        const wsBoardIds = allBoards.filter((b) => b.workspace_id === wsId).map((b) => b.id);
        setEditBoardIds((prevB) => prevB.filter((bId) => !wsBoardIds.includes(bId)));
        return prev.filter((id) => id !== wsId);
      }
      setExpandedWsIds((prevExp) => new Set([...prevExp, wsId]));
      return [...prev, wsId];
    });
  };

  const handleToggleBoard = (boardId, wsId) => {
    setEditBoardIds((prev) => {
      if (prev.includes(boardId)) return prev.filter((id) => id !== boardId);
      if (!editWsIds.includes(wsId)) {
        setEditWsIds((prevW) => [...prevW, wsId]);
      }
      return [...prev, boardId];
    });
  };

  const handleToggleAllBoardsInWs = (wsId) => {
    const wsBoards = allBoards.filter((b) => b.workspace_id === wsId);
    const wsBoardIds = wsBoards.map((b) => b.id);
    if (wsBoardIds.length === 0) return;

    const allSelected = wsBoardIds.every((id) => editBoardIds.includes(id));
    if (allSelected) {
      setEditBoardIds((prev) => prev.filter((id) => !wsBoardIds.includes(id)));
    } else {
      setEditBoardIds((prev) => Array.from(new Set([...prev, ...wsBoardIds])));
      if (!editWsIds.includes(wsId)) {
        setEditWsIds((prevW) => [...prevW, wsId]);
      }
      setExpandedWsIds((prevExp) => new Set([...prevExp, wsId]));
    }
  };

  const handleSaveAccess = async () => {
    if (!member) return;
    setSavingAccess(true);
    try {
      await assignCompanyMemberWorkspaces(workspace.id, member.id, editWsIds);
      await assignCompanyMemberBoards(workspace.id, member.id, editBoardIds);
      toast.show(`Updated workspace & board access for ${member.name}`, 'success');
    } catch (err) {
      toast.show(err?.message || 'Failed to update access', 'error');
    } finally {
      setSavingAccess(false);
    }
  };

  // Handlers: Security / Reset Password
  const handleSaveSecurity = async () => {
    if (!isOwner || !member) return;
    const cleanEmail = editEmail.trim();
    const cleanPassword = editPassword.trim();
    const cleanConfirm = confirmPassword.trim();
    const hasEmailChange = cleanEmail && cleanEmail.toLowerCase() !== (member.email || '').toLowerCase();
    const hasPasswordChange = Boolean(cleanPassword);

    if (!hasEmailChange && !hasPasswordChange) {
      toast.show('Enter a new email or password to update', 'info');
      return;
    }

    if (hasPasswordChange && cleanPassword !== cleanConfirm) {
      toast.show('New password and confirm password do not match', 'error');
      return;
    }

    setSavingSecurity(true);
    try {
      await updateCompanyMemberCredentials(workspace.id, member.id, {
        email: hasEmailChange ? cleanEmail : undefined,
        password: hasPasswordChange ? cleanPassword : undefined,
        must_change_password: editMustChangePassword
      });
      setMember((prev) => prev ? { ...prev, email: hasEmailChange ? cleanEmail : prev.email } : prev);
      setEditPassword('');
      setConfirmPassword('');
      setEditMustChangePassword(false);
      toast.show(`Updated credentials for ${member.name}`, 'success');
    } catch (err) {
      toast.show(err?.message || 'Failed to update credentials', 'error');
    } finally {
      setSavingSecurity(false);
    }
  };

  // Handler: Delete / Remove User
  const handleConfirmRemove = async () => {
    if (!member) return;
    setRemoving(true);
    try {
      await removeCompanyMember(workspace.id, member.id);
      toast.show(`${member.name} was removed from the organization`, 'success');
      navigate(`/w/${workspace.id}/company-members`, { replace: true });
    } catch (err) {
      toast.show(err?.message || 'Failed to remove member', 'error');
      setRemoving(false);
      setConfirmRemoveOpen(false);
    }
  };

  const filteredWorkspaces = useMemo(() => {
    let list = allWorkspaces;
    const q = accessSearch.trim().toLowerCase();

    if (q) {
      list = list.filter((ws) => {
        const wsMatch = ws.name.toLowerCase().includes(q);
        const boardMatch = allBoards.some((b) => b.workspace_id === ws.id && b.name.toLowerCase().includes(q));
        return wsMatch || boardMatch;
      });
    }

    if (wsFilterTab === 'assigned') {
      list = list.filter((ws) => editWsIds.includes(ws.id));
    } else if (wsFilterTab === 'unassigned') {
      list = list.filter((ws) => !editWsIds.includes(ws.id));
    }

    return list;
  }, [allWorkspaces, allBoards, accessSearch, wsFilterTab, editWsIds]);

  useEffect(() => {
    if (accessSearch.trim()) {
      const q = accessSearch.trim().toLowerCase();
      const matchingIds = allWorkspaces
        .filter((ws) => {
          const wsMatch = ws.name.toLowerCase().includes(q);
          const boardMatch = allBoards.some((b) => b.workspace_id === ws.id && b.name.toLowerCase().includes(q));
          return wsMatch || boardMatch;
        })
        .map((w) => w.id);
      setExpandedWsIds(new Set(matchingIds));
    }
  }, [accessSearch, allWorkspaces, allBoards]);

  const tabs = [
    { id: 'info', label: 'Info', icon: User },
    { id: 'role', label: 'Assign Role', icon: Shield },
    { id: 'access', label: 'Workspaces & Boards', icon: Briefcase },
    { id: 'security', label: 'Reset Password', icon: KeyRound },
    { id: 'audit', label: 'Audit', icon: Activity },
    { id: 'delete', label: 'Delete User', icon: Trash2, danger: true }
  ];

  if (loading && !member) {
    return (
      <div className="flex-1 flex items-center justify-center bg-app h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!member) return null;

  const isTargetOwner =
    (member.role || '').trim().toLowerCase() === 'owner' ||
    Boolean(
      member.workspaces?.some(
        (w) => w.is_system === 1 && (w.resolved_role_name || w.role_name || '').trim().toLowerCase() === 'owner'
      )
    );

  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-app select-none text-left p-3.5 sm:p-6 md:p-8">
      <div className="max-w-5xl mx-auto w-full space-y-6 pb-16">
        {/* Back link & Member Summary Header */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => navigate(`/w/${workspace.id}/company-members`)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-primary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Members</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-surface border border-border rounded-2xl shadow-2xs">
            <div className="flex items-center gap-4 min-w-0">
              <Avatar
                name={member.name}
                src={member.avatar_url || member.avatar}
                user={member}
                size="md"
                className="w-12 h-12 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-black text-text-primary truncate">
                    {member.name}
                  </h1>
                  <Badge variant={getRoleBadgeVariant(member.role)} className="text-xs font-bold">
                    {member.role || 'Team Member'}
                  </Badge>
                  {member.is_tester && (
                    <Badge variant="outline" className="text-[11px] font-bold">
                      QA
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-text-muted truncate mt-0.5">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-tint text-primary border border-primary/20">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{editWsIds.length} {editWsIds.length === 1 ? 'Workspace' : 'Workspaces'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-surface-muted border border-border/70 text-text-secondary">
                <Layers className="w-3.5 h-3.5 text-info" />
                <span>{editBoardIds.length} {editBoardIds.length === 1 ? 'Board' : 'Boards'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Persistent URL-backed Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border pb-2" role="tablist" aria-label="Edit member sections">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? tab.danger
                      ? 'bg-danger text-white shadow-xs'
                      : 'bg-primary text-white shadow-xs'
                    : tab.danger
                      ? 'text-danger hover:bg-danger-tint'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 0: MEMBER INFO */}
        {activeTab === 'info' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xs">
            <div>
              <h2 className="text-sm font-bold text-text-primary">Member Information</h2>
              <p className="text-xs text-text-muted mt-0.5">
                Profile details, role, and current workspace & board assignments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">Full Name</span>
                <span className="text-sm font-bold text-text-primary mt-1 block truncate">{member.name || '—'}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">Email Address</span>
                <span className="text-sm font-semibold text-text-primary mt-1 block truncate">{member.email || '—'}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">Role</span>
                <div className="mt-1">
                  <Badge variant={getRoleBadgeVariant(member.role)} className="text-xs font-bold">
                    {member.role || 'Team Member'}
                  </Badge>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">Member Type</span>
                <div className="mt-1">
                  <Badge variant="outline" className="text-xs font-semibold">
                    {member.is_tester ? 'Tester / QA' : 'Delivery / Standard'}
                  </Badge>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">User ID</span>
                <span className="text-sm font-mono font-semibold text-text-primary mt-1 block">#{member.id}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/60">
                <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">Joined On</span>
                <span className="text-sm font-semibold text-text-primary mt-1 block">
                  {member.created_at ? formatDate(member.created_at) : '—'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/60">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Workspaces ({(member.workspaces || []).length})
                </h3>
                {(member.workspaces || []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {member.workspaces.map((ws) => (
                      <span
                        key={ws.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-tint text-primary border border-primary/20"
                      >
                        <Briefcase className="w-3 h-3" />
                        <span>{ws.name}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">No workspaces assigned.</p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Boards ({(member.boards || []).length})
                </h3>
                {(member.boards || []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {member.boards.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-surface-muted border border-border/70 text-text-secondary"
                      >
                        <Layers className="w-3 h-3 text-info" />
                        <span>{b.name}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">No boards assigned.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: ASSIGN ROLE & TESTER FLAG */}
        {activeTab === 'role' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xs">
            <div className="space-y-3 max-w-md">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Organization Role</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Changing the role applies it across all assigned workspaces for this employee.
                </p>
              </div>
              {isTargetOwner ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-muted/60 border border-border text-sm font-semibold text-text-secondary cursor-not-allowed">
                    <span>{member.role || 'Owner'} (System)</span>
                    <Lock className="w-4 h-4 text-text-muted shrink-0" />
                  </div>
                  <p className="text-xs text-text-muted flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>The Owner role is locked and cannot be changed.</span>
                  </p>
                </div>
              ) : (
                <>
                  <Select
                    value={editRoleId}
                    onChange={setEditRoleId}
                    className="w-full text-sm font-semibold"
                    options={roles
                      .filter((r) => (r.name || '').trim().toLowerCase() !== 'owner')
                      .map((r) => ({
                        value: String(r.id),
                        label: `${r.name}${r.is_system ? ' (System)' : ''}`
                      }))}
                  />
                  <div className="pt-1">
                    <Button
                      variant="primary"
                      onClick={handleSaveRole}
                      loading={savingRole}
                      leftIcon={<Check className="w-4 h-4" />}
                      className="cursor-pointer shadow-xs"
                    >
                      Save Role
                    </Button>
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-border/60 pt-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Tester / QA</h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Tester/QA members are reported on the cards they raise and verify, as well as cards assigned to them.
                </p>
              </div>
              {isOwner ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(member.is_tester)}
                  aria-label={`Toggle Tester / QA for ${member.name}`}
                  onClick={handleToggleTester}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                    member.is_tester ? 'bg-primary border-primary' : 'bg-surface-muted border-border'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-surface shadow-xs transition-transform ${
                      member.is_tester ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              ) : (
                <Badge variant="outline" className="text-xs font-semibold">
                  {member.is_tester ? 'QA Enabled' : 'Standard'}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: WORKSPACES & BOARDS */}
        {activeTab === 'access' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Workspace & Board Access</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Grant access to workspaces and select specific boards.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={handleSaveAccess}
                loading={savingAccess}
                leftIcon={<Check className="w-4 h-4" />}
                className="cursor-pointer shadow-xs shrink-0"
              >
                Save Access
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-2 bg-surface-muted/50 rounded-xl border border-border/70">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={accessSearch}
                  onChange={(e) => setAccessSearch(e.target.value)}
                  placeholder="Search workspaces or boards..."
                  className="w-full pl-8 pr-3 py-1.5 bg-surface border border-border rounded-lg text-xs font-medium text-text-primary placeholder:text-text-muted outline-hidden focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-1 shrink-0 bg-surface p-0.5 rounded-lg border border-border/60">
                {[
                  { id: 'all', label: 'All', count: allWorkspaces.length },
                  { id: 'assigned', label: 'Assigned', count: allWorkspaces.filter((w) => editWsIds.includes(w.id)).length },
                  { id: 'unassigned', label: 'Unassigned', count: allWorkspaces.filter((w) => !editWsIds.includes(w.id)).length }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWsFilterTab(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      wsFilterTab === tab.id
                        ? 'bg-primary text-white shadow-2xs'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-muted'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setExpandedWsIds(new Set(filteredWorkspaces.map((w) => w.id)))}
                  className="text-[11px] font-semibold text-text-secondary hover:text-primary px-2 py-1 rounded-md hover:bg-surface cursor-pointer"
                >
                  Expand All
                </button>
                <span className="text-border">|</span>
                <button
                  type="button"
                  onClick={() => setExpandedWsIds(new Set())}
                  className="text-[11px] font-semibold text-text-secondary hover:text-primary px-2 py-1 rounded-md hover:bg-surface cursor-pointer"
                >
                  Collapse All
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredWorkspaces.length > 0 ? (
                filteredWorkspaces.map((ws) => {
                  const isWsChecked = editWsIds.includes(ws.id);
                  const isExpanded = expandedWsIds.has(ws.id);
                  const wsBoards = allBoards.filter((b) => b.workspace_id === ws.id);
                  const selectedBoardsInWs = wsBoards.filter((b) => editBoardIds.includes(b.id));
                  const allBoardsSelected = wsBoards.length > 0 && selectedBoardsInWs.length === wsBoards.length;
                  const q = accessSearch.trim().toLowerCase();
                  const visibleBoards = q
                    ? wsBoards.filter((b) => b.name.toLowerCase().includes(q) || ws.name.toLowerCase().includes(q))
                    : wsBoards;

                  return (
                    <div
                      key={ws.id}
                      className={`rounded-xl border transition-all ${
                        isWsChecked ? 'bg-surface border-primary/40 shadow-2xs' : 'bg-surface/80 border-border/70'
                      }`}
                    >
                      <div className="flex items-center justify-between p-3 gap-2 select-none">
                        <button
                          type="button"
                          onClick={() => handleToggleWorkspace(ws.id)}
                          className="cursor-pointer text-left flex items-center gap-2.5 min-w-0 flex-1"
                        >
                          {isWsChecked ? (
                            <CheckSquare className="w-4 h-4 text-primary shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-text-muted shrink-0" />
                          )}
                          <Briefcase className="w-4 h-4 text-primary shrink-0" />
                          <span className={`text-xs truncate ${isWsChecked ? 'font-bold text-text-primary' : 'font-semibold text-text-secondary'}`}>
                            {ws.name}
                          </span>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-muted text-text-muted border border-border/60">
                            {selectedBoardsInWs.length} of {wsBoards.length} boards
                          </span>
                          {wsBoards.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleToggleAllBoardsInWs(ws.id)}
                              className="text-[11px] font-semibold text-text-secondary hover:text-primary px-2 py-1 rounded-md hover:bg-surface-muted cursor-pointer"
                            >
                              {allBoardsSelected ? 'Deselect all' : 'Select all'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedWsIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(ws.id)) next.delete(ws.id);
                                else next.add(ws.id);
                                return next;
                              });
                            }}
                            className="p-1 rounded-md hover:bg-surface-muted text-text-muted hover:text-text-primary cursor-pointer"
                          >
                            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-border/40 bg-surface-muted/20">
                          {visibleBoards.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">
                              {visibleBoards.map((board) => {
                                const isBoardChecked = editBoardIds.includes(board.id);
                                return (
                                  <div
                                    key={board.id}
                                    onClick={() => handleToggleBoard(board.id, ws.id)}
                                    className={`flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer text-xs select-none ${
                                      isBoardChecked
                                        ? 'bg-primary-tint/30 border-primary text-text-primary font-semibold'
                                        : 'bg-surface hover:bg-surface-muted/60 border-border/60 text-text-secondary'
                                    }`}
                                  >
                                    {isBoardChecked ? (
                                      <CheckSquare className="w-3.5 h-3.5 text-primary shrink-0" />
                                    ) : (
                                      <Square className="w-3.5 h-3.5 text-text-muted shrink-0" />
                                    )}
                                    <Layers className="w-3.5 h-3.5 text-primary shrink-0" />
                                    <span className="truncate flex-1">{board.name}</span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-text-muted italic py-1 pl-1">
                              No active boards in this workspace.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-10 text-center text-xs text-text-muted border border-dashed border-border rounded-xl">
                  No workspaces found matching current filter or search.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: RESET PASSWORD & CREDENTIALS */}
        {activeTab === 'security' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Credentials & Password Reset</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Update the member's email address or set a new password.
                </p>
              </div>
              <span className="text-[10px] font-bold text-primary px-2.5 py-1 rounded-full bg-primary-tint border border-primary/20">
                Owner Only
              </span>
            </div>

            {isOwner ? (
              <div className="space-y-4 max-w-xl">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-text-secondary">Email Address</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      placeholder="user@company.com"
                      className="w-full pl-9 pr-3 py-2 bg-surface border border-border focus:border-primary rounded-lg text-xs font-medium text-text-primary outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-text-secondary">New Password</label>
                    <div className="relative">
                      <KeyRound className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showEditPassword ? 'text' : 'password'}
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        placeholder="Leave blank to keep unchanged"
                        className="w-full pl-9 pr-9 py-2 bg-surface border border-border focus:border-primary rounded-lg text-xs font-medium text-text-primary outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditPassword(!showEditPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                        aria-label={showEditPassword ? 'Hide password' : 'Show password'}
                      >
                        {showEditPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-text-secondary">Confirm Password</label>
                    <div className="relative">
                      <KeyRound className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        disabled={!editPassword.trim()}
                        className={`w-full pl-9 pr-9 py-2 bg-surface border rounded-lg text-xs font-medium text-text-primary outline-hidden disabled:opacity-50 disabled:cursor-not-allowed ${
                          confirmPassword.trim() && editPassword.trim() !== confirmPassword.trim()
                            ? 'border-danger focus:border-danger'
                            : 'border-border focus:border-primary'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={!editPassword.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer disabled:opacity-50"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    {confirmPassword.trim() && editPassword.trim() !== confirmPassword.trim() && (
                      <p className="text-[11px] text-danger font-medium">Passwords do not match</p>
                    )}
                  </div>
                </div>

                {editPassword.trim() && (
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary select-none">
                    <input
                      type="checkbox"
                      checked={editMustChangePassword}
                      onChange={(e) => setEditMustChangePassword(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary/30"
                    />
                    <span>Force user to change password upon next login</span>
                  </label>
                )}

                <Button
                  variant="primary"
                  onClick={handleSaveSecurity}
                  loading={savingSecurity}
                  disabled={Boolean(editPassword.trim() && editPassword.trim() !== confirmPassword.trim())}
                  leftIcon={<Check className="w-4 h-4" />}
                  className="cursor-pointer shadow-xs"
                >
                  Save Credentials
                </Button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-surface-muted/40 border border-border text-xs text-text-muted">
                Only the organization Owner can change member email addresses or reset passwords.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Member Audit Trail</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Recent actions, task updates, and security events for {member.name}.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadAudit(auditPage)}
                leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${auditLoading ? 'animate-spin' : ''}`} />}
                className="text-xs cursor-pointer"
              >
                Refresh
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search activity..."
                  className="w-full pl-8 pr-3 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary placeholder:text-text-muted outline-hidden focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {AUDIT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setAuditCategory(cat.id);
                      setAuditPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      auditCategory === cat.id
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface text-text-secondary border-border hover:bg-surface-muted'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {auditLoading ? (
              <div className="py-12 flex justify-center">
                <Spinner size="md" />
              </div>
            ) : auditLogs.length === 0 ? (
              <div className="py-12 text-center text-xs text-text-muted border border-dashed border-border rounded-xl">
                No audit events found for this member.
              </div>
            ) : (
              <div className="divide-y divide-border/60 border border-border/70 rounded-xl overflow-hidden">
                {auditLogs.map((log, idx) => (
                  <div key={log.id || idx} className="p-3.5 bg-surface hover:bg-surface-muted/30 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary">
                        {log.description || log.summary || log.action_type || log.event_type || 'Activity event'}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-text-muted flex-wrap">
                        {log.action_type && <Badge variant="outline" className="text-[10px]">{log.action_type}</Badge>}
                        {log.board_name && <span>Board: {log.board_name}</span>}
                        {log.workspace_name && <span>· {log.workspace_name}</span>}
                      </div>
                    </div>
                    <span className="text-[11px] text-text-muted whitespace-nowrap shrink-0">
                      {log.created_at ? formatDate(log.created_at) : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Pagination
              page={auditPagination.page}
              totalPages={auditPagination.totalPages}
              total={auditPagination.total}
              limit={auditPagination.limit || 20}
              itemLabel="events"
              onPageChange={setAuditPage}
              disabled={auditLoading}
              className="rounded-b-xl"
            />
          </div>
        )}

        {/* TAB 5: DELETE / REMOVE USER */}
        {activeTab === 'delete' && (
          <div className="bg-surface border border-danger/30 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-danger-tint text-danger flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-text-primary">Remove User from Organization</h2>
                <p className="text-xs text-text-muted mt-1 leading-relaxed">
                  Removing <strong>{member.name}</strong> ({member.email}) revokes their access to all workspaces and boards in this organization. This action cannot be undone automatically.
                </p>
              </div>
            </div>

            {isTargetOwner ? (
              <p className="text-xs text-text-muted flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>The organization Owner cannot be removed.</span>
              </p>
            ) : canRemove ? (
              <div className="pt-2">
                <Button
                  variant="danger"
                  onClick={() => setConfirmRemoveOpen(true)}
                  loading={removing}
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  className="cursor-pointer"
                >
                  Remove {member.name}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                You do not have permission to remove members.
              </p>
            )}
          </div>
        )}

        <ConfirmDialog
          isOpen={confirmRemoveOpen}
          title="Remove Member from Company"
          message={`Are you sure you want to remove ${member.name} (${member.email}) from the entire company? They will lose access to all workspaces and boards.`}
          confirmText="Remove Member"
          variant="danger"
          onConfirm={handleConfirmRemove}
          onClose={() => setConfirmRemoveOpen(false)}
        />
      </div>
    </div>
  );
}
