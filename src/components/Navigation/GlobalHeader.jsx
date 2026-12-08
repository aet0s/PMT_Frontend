// client/src/components/Navigation/GlobalHeader.jsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Menu,
  ArrowLeft,
  Pencil,
  Check,
  ChevronDown,
  Search,
  X,
  Palette,
  MoreHorizontal,
  Archive,
  Trash2,
  LayoutGrid,
  Users,
  BarChart3,
  Settings,
  FolderKanban,
  Sparkles,
  Inbox,
  CalendarCheck,
  ShieldCheck,
  CheckSquare,
  StickyNote,
  Activity
} from 'lucide-react';
import NotificationBell from '../Notifications/NotificationBell';
import UserDropdown from '../ui/UserDropdown';
import { PALETTES, getThemeDotClass } from '../../lib/palettes';
import { usePermissions } from '../../context/PermissionContext';

export default function GlobalHeader({
  workspace,
  board,
  boards = [],
  subPath = '',
  onOpenMobileSidebar,
  onSelectNotificationCard,
  onOpenAllNotifications,
  // Board-specific callbacks
  canEditBoard: propCanEditBoard,
  canDeleteBoard: propCanDeleteBoard,
  canArchiveBoard: propCanArchiveBoard,
  onUpdateBoard,
  onArchiveBoard,
  onDeleteBoard,
  isActivityOpen = false,
  onToggleActivity,
  className = ''
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Multi-level route pathname history (ignores ?card= / ?search= query changes)
  const routeStackRef = useRef([]);
  const isBackNavRef = useRef(false);
  const [canStepBack, setCanStepBack] = useState(false);

  useEffect(() => {
    const path = location.pathname;
    if (isBackNavRef.current) {
      isBackNavRef.current = false;
      setCanStepBack(routeStackRef.current.length > 1 || window.history.length > 1);
      return;
    }
    const stack = routeStackRef.current;
    if (stack[stack.length - 1] !== path) {
      stack.push(path);
      if (stack.length > 30) stack.shift();
    }
    setCanStepBack(stack.length > 1 || window.history.length > 1);
  }, [location.pathname]);

  const handleGlobalBack = () => {
    const stack = routeStackRef.current;
    if (stack.length > 1) {
      stack.pop();
      const prevPath = stack[stack.length - 1];
      isBackNavRef.current = true;
      setCanStepBack(stack.length > 1 || window.history.length > 1);
      navigate(prevPath);
      return;
    }
    if (workspace?.id && location.pathname !== `/w/${workspace.id}/home`) {
      navigate(`/w/${workspace.id}/home`);
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/');
  };

  const [boardSwitcherQuery, setBoardSwitcherQuery] = useState('');
  const { hasPermission, userRole } = usePermissions();
  const userRank = Number(userRole?.rank || 0);
  const roleName = String(userRole?.name || '').toLowerCase();
  const isOwnerOrAdmin = roleName === 'owner' || roleName === 'admin' || roleName === 'super admin' || userRank >= 80;

  const canEditBoard = propCanEditBoard ?? (isOwnerOrAdmin || hasPermission('project.edit_settings'));
  const canDeleteBoard = propCanDeleteBoard ?? (isOwnerOrAdmin || hasPermission('project.delete'));
  const canArchiveBoard = propCanArchiveBoard ?? (isOwnerOrAdmin || hasPermission('project.archive'));
  const canViewActivity = hasPermission('activity.view');

  // Search input state (bound to URL ?search=)
  const searchQuery = searchParams.get('search') || '';
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setLocalSearch(val);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      return next;
    });
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      return next;
    });
  };

  // Inline board rename state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(board?.name || '');

  useEffect(() => {
    if (board?.name) {
      setTitleInput(board.name);
    }
  }, [board?.name]);

  const handleSaveRename = async () => {
    if (!titleInput.trim() || titleInput === board?.name) {
      setIsEditingTitle(false);
      return;
    }
    if (onUpdateBoard && board?.id) {
      try {
        await onUpdateBoard(board.id, { name: titleInput.trim() });
      } catch (err) {
        console.error('Failed to rename board:', err);
      }
    }
    setIsEditingTitle(false);
  };

  // Quick Board Switcher dropdown
  const [isBoardSwitcherOpen, setIsBoardSwitcherOpen] = useState(false);
  const boardSwitcherRef = useRef(null);

  // Board actions menu dropdown
  const [isBoardMenuOpen, setIsBoardMenuOpen] = useState(false);
  const boardMenuRef = useRef(null);

  // Palette picker dropdown
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const paletteRef = useRef(null);
  const paletteButtonRef = useRef(null);

  // Click outside listener for all dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boardSwitcherRef.current && !boardSwitcherRef.current.contains(e.target)) {
        setIsBoardSwitcherOpen(false);
      }
      if (boardMenuRef.current && !boardMenuRef.current.contains(e.target)) {
        setIsBoardMenuOpen(false);
      }
      if (
        paletteRef.current &&
        !paletteRef.current.contains(e.target) &&
        paletteButtonRef.current &&
        !paletteButtonRef.current.contains(e.target)
      ) {
        setIsPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Determine active view context
  const pathParts = subPath ? subPath.split('/') : [];
  const cleanSub = pathParts[0] || 'home';
  const projectSubView = cleanSub === 'p' ? pathParts[2] || 'board' : null;
  const isProjectRoute = cleanSub === 'p' && Boolean(pathParts[1]) && projectSubView === 'board';
  const isWorkspaceToolRoute = [
    'audit',
    'home',
    'members',
    'company-members',
    'reports',
    'settings',
    'archive',
    'notifications',
    'daily-tracker',
    'my-tasks',
    'notes',
    'issues',
    'list',
    'calendar',
    'account',
    'profile',
    'activity'
  ].includes(cleanSub);
  const isOnBoard = Boolean(board && (isProjectRoute || (!isWorkspaceToolRoute && cleanSub !== 'p')));

  // Page title and icon mapping for non-board pages (matches sidebar menu names, no extra badges)
  const effectiveSub = cleanSub === 'p' && projectSubView ? projectSubView : cleanSub;
  const pageMeta = useMemo(() => {
    if (isOnBoard) return null;
    if (effectiveSub === 'company-members' && pathParts[1]) {
      return { title: 'Edit Member', icon: Users };
    }
    switch (effectiveSub) {
      case 'home':
        return { title: 'Dashboard', icon: LayoutGrid };
      case 'my-tasks':
        return { title: 'My Tasks', icon: CheckSquare };
      case 'notes':
        return { title: 'Notes', icon: StickyNote };
      case 'members':
        return { title: 'Workspace Members', icon: Users };
      case 'company-members':
        return { title: 'Company Members', icon: Users };
      case 'reports':
        return { title: 'Report', icon: BarChart3 };
      case 'settings':
        return { title: 'Workspace Settings', icon: Settings };
      case 'account':
        return { title: 'Account Settings', icon: Settings };
      case 'profile':
        return { title: 'User Profile', icon: Users };
      case 'archive':
        return { title: 'Archived', icon: Archive };
      case 'notifications':
        return { title: 'Notifications', icon: Inbox };
      case 'daily-tracker':
        return { title: 'Daily Tracker', icon: CalendarCheck };
      case 'audit':
        return { title: 'Audit Log', icon: ShieldCheck };
      case 'calendar':
        return { title: 'Calendar', icon: Sparkles };
      case 'activity':
        return { title: 'Activity Feed', icon: Activity };
      case 'list':
      case 'issues':
        return { title: 'Issues', icon: CheckSquare };
      default:
        return { title: workspace?.name || 'Dashboard', icon: FolderKanban };
    }
  }, [isOnBoard, effectiveSub, pathParts, workspace?.name]);

  const PageIcon = pageMeta?.icon || LayoutGrid;

  return (
    <header
      className={`relative z-30 h-16 px-3 sm:px-6 lg:px-8 bg-app flex items-center justify-between shrink-0 select-none border-b border-border/40 ${className}`}
    >
      {/* ======================================================== */}
      {/* LEFT ZONE: Mobile Menu Toggle + Title / Switcher         */}
      {/* ======================================================== */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 md:flex-initial">
        {/* Mobile Hamburger Drawer Button */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 text-text-secondary hover:text-text-primary bg-surface hover:bg-surface-muted border border-border rounded-xl lg:hidden transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0 shadow-2xs"
          title="Open Menu"
          aria-label="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Icon-Only Back Button (multi-level route history, skips closed card modals) */}
        <button
          type="button"
          onClick={handleGlobalBack}
          disabled={!canStepBack && location.pathname === `/w/${workspace?.id}/home`}
          className="w-8 h-8 rounded-xl bg-surface hover:bg-surface-muted border border-border/80 text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 shadow-2xs transition-all cursor-pointer group"
          title="Go back"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {isOnBoard ? (
          // --- BOARD TITLE MODE ---
          isEditingTitle && canEditBoard ? (
            <div className="flex items-center gap-2 min-w-0">
              <input
                type="text"
                autoFocus
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveRename();
                  if (e.key === 'Escape') setIsEditingTitle(false);
                }}
                onBlur={handleSaveRename}
                className="text-base sm:text-lg font-bold text-text-primary bg-surface border border-primary rounded-xl px-2.5 py-1 focus:outline-none min-w-[140px]"
              />
              <button
                type="button"
                onClick={handleSaveRename}
                className="p-1.5 bg-primary hover:bg-primary-hover text-white rounded-xl cursor-pointer transition-colors shrink-0"
                title="Save board name"
                aria-label="Save board name"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <div
                className={`flex items-center gap-2 group min-w-0 ${canEditBoard ? 'cursor-pointer' : 'cursor-default'}`}
                onClick={canEditBoard ? () => setIsEditingTitle(true) : undefined}
                title={canEditBoard ? 'Click to rename project' : undefined}
              >
                <h1 className="text-base sm:text-lg lg:text-xl font-black text-text-primary tracking-tight truncate group-hover:text-primary transition-colors flex items-center gap-2">
                  <span className="truncate">{board.name}</span>
                </h1>
                {canEditBoard && (
                  <Pencil className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100 shrink-0" />
                )}
              </div>

              {/* Quick Board Switcher Dropdown */}
              {boards && boards.length > 1 && (
                <div className="relative shrink-0" ref={boardSwitcherRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsBoardSwitcherOpen((prev) => {
                        if (prev) setBoardSwitcherQuery('');
                        return !prev;
                      });
                    }}
                    className={`h-7 px-2 rounded-lg border transition-all cursor-pointer inline-flex items-center gap-1 ${
                      isBoardSwitcherOpen
                        ? 'bg-primary-tint text-primary border-primary/40 shadow-2xs'
                        : 'bg-surface text-text-muted hover:text-text-primary hover:bg-surface-muted border-border/80 shadow-2xs'
                    }`}
                    title="Switch Project"
                    aria-label="Switch Project"
                  >
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isBoardSwitcherOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isBoardSwitcherOpen && (
                    <div className="absolute left-0 top-full mt-2 w-72 bg-surface border border-border/90 rounded-2xl shadow-xl z-50 overflow-hidden animate-sassy-dropdown-left">
                      <div className="px-3.5 py-2.5 bg-surface-muted/40 border-b border-border/60 flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                          Projects &amp; Boards
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-surface border border-border/70 text-[10px] font-bold text-text-secondary tabular-nums">
                          {boards.length}
                        </span>
                      </div>

                      {boards.length >= 6 && (
                        <div className="px-2.5 pt-2">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={boardSwitcherQuery}
                              onChange={(e) => setBoardSwitcherQuery(e.target.value)}
                              placeholder="Filter boards..."
                              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-surface-muted/50 border border-border/70 rounded-xl text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50"
                            />
                          </div>
                        </div>
                      )}

                      <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                        {boards
                          .filter((b) => !boardSwitcherQuery.trim() || b.name.toLowerCase().includes(boardSwitcherQuery.trim().toLowerCase()))
                          .map((b) => {
                            const isCurrent = Number(b.id) === Number(board.id);
                            const dotColor = getThemeDotClass(b.background_color);
                            return (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => {
                                  setIsBoardSwitcherOpen(false);
                                  setBoardSwitcherQuery('');
                                  if (!isCurrent) {
                                    navigate(`/w/${workspace?.id}/p/${b.id}/board`);
                                  }
                                }}
                                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                                  isCurrent
                                    ? 'bg-primary-tint text-primary font-bold'
                                    : 'text-text-primary hover:bg-surface-muted'
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 border border-border-strong ${dotColor}`} />
                                <span className="truncate flex-1">{b.name}</span>
                                {isCurrent && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        ) : (
          // --- PAGE TITLE MODE (Non-board pages): single clean heading with icon ---
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <PageIcon className="w-4 h-4" />
            </div>
            <h1 className="text-base sm:text-lg font-black text-text-primary tracking-tight truncate">
              {pageMeta?.title}
            </h1>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* CENTER ZONE: Global Search & Action Badges               */}
      {/* ======================================================== */}
      <div className="hidden md:flex flex-1 items-center justify-center gap-2 sm:gap-3 px-2 min-w-0">
        {/* Universal Pill Search */}
        <div className="relative w-52 lg:w-72 xl:w-80">
          <label htmlFor="global-search-input" className="sr-only">
            Search task, project, label
          </label>
          <input
            id="global-search-input"
            type="text"
            placeholder="Search task, project, label ..."
            value={localSearch}
            onChange={handleSearchChange}
            className="w-full pl-4 pr-10 py-1.5 bg-surface-muted/60 border border-border/80 rounded-full text-text-primary placeholder:text-text-muted text-xs focus:outline-none focus:border-primary focus:bg-surface focus-visible:ring-2 focus-visible:ring-primary/20 transition-all min-h-[38px] shadow-2xs"
          />
          {localSearch ? (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-0.5 cursor-pointer"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          )}
        </div>

        {/* Board Specific Controls: Palette, Activity, Actions Menu */}
        {isOnBoard && (
          <>
            {/* Theme Palette Button */}
            {canEditBoard && (
              <button
                ref={paletteButtonRef}
                type="button"
                onClick={() => setIsPaletteOpen((prev) => !prev)}
                className="p-2 bg-surface hover:bg-surface-muted text-text-secondary hover:text-text-primary border border-border rounded-xl transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center shadow-2xs"
                title="Change Board Theme"
                aria-label="Change Board Theme"
              >
                <Palette className="w-4 h-4" />
              </button>
            )}

            {/* Board Actions Overflow Menu (Archive, Delete, Rename) - STRICTLY GATED BY RBAC PERMISSIONS */}
            {((canEditBoard && onUpdateBoard) || (canArchiveBoard && onArchiveBoard) || (canDeleteBoard && onDeleteBoard)) && (
              <div className="relative" ref={boardMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsBoardMenuOpen((prev) => !prev)}
                  className="p-2 bg-surface hover:bg-surface-muted text-text-secondary hover:text-text-primary border border-border rounded-xl transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center shadow-2xs"
                  title="Board Actions"
                  aria-label="Board Actions"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {isBoardMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-surface border border-border/80 rounded-2xl shadow-xl z-50 py-1.5 text-text-primary animate-sassy-dropdown">
                    {canEditBoard && onUpdateBoard && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsBoardMenuOpen(false);
                          setIsEditingTitle(true);
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-surface-muted transition-colors cursor-pointer text-left"
                      >
                        <Pencil className="w-3.5 h-3.5 text-text-secondary" />
                        Rename Board
                      </button>
                    )}
                    {canArchiveBoard && onArchiveBoard && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsBoardMenuOpen(false);
                          if (onArchiveBoard) onArchiveBoard();
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-warning-text hover:bg-warning-tint transition-colors cursor-pointer text-left"
                      >
                        <Archive className="w-3.5 h-3.5 text-warning" />
                        Archive Board
                      </button>
                    )}
                    {canDeleteBoard && onDeleteBoard && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsBoardMenuOpen(false);
                          if (onDeleteBoard) onDeleteBoard();
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-danger-text hover:bg-danger-tint transition-colors cursor-pointer text-left"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-danger" />
                        Delete Board
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* ======================================================== */}
      {/* RIGHT ZONE: Global Notification Bell & User Dropdown     */}
      {/* ======================================================== */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 pl-2">
        <NotificationBell
          onSelectNotificationCard={onSelectNotificationCard}
          onOpenAllNotifications={onOpenAllNotifications}
        />
        <UserDropdown workspaceId={workspace?.id} />
      </div>

      {/* ======================================================== */}
      {/* FLOATING PALETTE PICKER (Rendered below Palette Button)   */}
      {/* ======================================================== */}
      {isOnBoard && isPaletteOpen && (
        <div
          ref={paletteRef}
          className="absolute right-2 sm:right-20 top-18 bg-surface border border-border rounded-2xl shadow-xl p-4 z-50 w-[calc(100vw-1rem)] max-w-xs sm:w-80 space-y-3 text-left animate-sassy-dropdown"
        >
          <div className="flex items-center justify-between pb-1 border-b border-border/50">
            <span className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Project Background Theme
            </span>
            <button
              type="button"
              onClick={() => setIsPaletteOpen(false)}
              className="text-text-muted hover:text-text-primary cursor-pointer p-1 rounded-lg"
              aria-label="Close palette picker"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {PALETTES.map((p) => (
              <div
                key={p.name}
                onClick={() => {
                  if (onUpdateBoard && board?.id) {
                    onUpdateBoard(board.id, { background_color: p.bg });
                  }
                  setIsPaletteOpen(false);
                }}
                className={`h-14 rounded-xl ${p.bg} cursor-pointer border-2 transition-all p-2 flex flex-col justify-end ${
                  board?.background_color === p.bg
                    ? 'border-primary shadow-sm scale-102 ring-2 ring-primary/20'
                    : 'border-border hover:border-border-strong hover:scale-101'
                }`}
              >
                <span className="text-[11px] font-semibold text-text-primary truncate">
                  {p.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
