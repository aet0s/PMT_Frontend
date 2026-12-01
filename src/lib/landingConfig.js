// client/src/lib/landingConfig.js
// Central configuration and verified product metadata for the TaskFlow landing page.

export const LANDING_CONFIG = {
  productName: 'TaskFlow',
  tagline: 'Enterprise Project Management',
  domain: 'https://pmtmgmt.solarman.in',
  // To be confirmed by the owner
  companyName: 'Solarman Engineering Project Pvt. Ltd.',
  companyAttributionPendingConfirmation: true,
  copyrightYear: 2026,
  // Placeholder legal routes (no legal copy invented; omit or link to placeholder)
  legalLinks: {
    showPlaceholders: false,
    privacyPath: null,
    termsPath: null
  }
};

export const NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'Features', href: '#features' },
  { label: 'Roles', href: '#roles' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' }
];

export const SCROLLY_STEPS = [
  {
    id: 'plan',
    index: 0,
    eyebrow: '01 · Boards & Lists',
    title: 'Plan on boards',
    description:
      'Organize deliverables across structured lists with labels, checklists, due dates, and automatic stage timestamps.',
    ctaLabel: null
  },
  {
    id: 'collaborate',
    index: 1,
    eyebrow: '02 · Collaboration',
    title: 'Assign and collaborate',
    description:
      'Assign owners, discuss decisions in threaded comments, mention teammates, and attach project files directly to cards.',
    ctaLabel: null
  },
  {
    id: 'track',
    index: 2,
    eyebrow: '03 · Daily Execution',
    title: 'Track the day',
    description:
      'Follow team status in Daily Tracker across five fixed states: On track, Blocked / Needs help, Not updated yet, On leave, and No tasks.',
    ctaLabel: null
  },
  {
    id: 'control',
    index: 3,
    eyebrow: '04 · Governance',
    title: 'Stay in control',
    description:
      'Enforce role-based permissions across workspaces and boards while recording every change in an immutable audit timeline.',
    ctaLabel: null
  },
  {
    id: 'report',
    index: 4,
    eyebrow: '05 · Visibility',
    title: 'Report and decide',
    description:
      'Review stage durations, completion velocity, and overdue tasks, then export structured CSV or XLSX reports.',
    ctaLabel: 'Create a workspace'
  }
];

/**
 * Maps a normalized scroll progress [0, 1] to a discrete step index [0, totalSteps - 1].
 */
export function getScrollStepIndex(progress, totalSteps = SCROLLY_STEPS.length) {
  if (!Number.isFinite(progress) || totalSteps <= 1) return 0;
  const clamped = Math.max(0, Math.min(0.9999, progress));
  return Math.min(totalSteps - 1, Math.floor(clamped * totalSteps));
}

// Derived directly from server/src/rbac/registry.js SYSTEM_ROLES
export const SYSTEM_ROLES = [
  {
    id: 'owner',
    name: 'Owner',
    rank: 100,
    editable: false,
    summary: 'Full administrative control over company data, workspaces, members, security policies, and billing.',
    capabilities: [
      'Manage company security policies and data exports',
      'Create, edit, archive, and delete any workspace',
      'Invite, deactivate, and assign roles to any member',
      'Create, edit, and delete custom roles',
      'Access all project boards, audit logs, and executive reports'
    ]
  },
  {
    id: 'admin',
    name: 'Admin',
    rank: 80,
    editable: true,
    summary: 'Company-wide administrator with workspace, member, role, and project control, excluding company deletion and billing.',
    capabilities: [
      'Configure security policies and manage member 2FA resets',
      'Create, edit, and archive workspaces',
      'Invite members, assign roles, and manage custom roles',
      'Access all boards, audit logs, and exportable reports',
      'Manage projects, sprints, milestones, and daily check-ins'
    ]
  },
  {
    id: 'project-manager',
    name: 'Project Manager',
    rank: 60,
    editable: true,
    summary: 'Leads project execution, board settings, workflows, sprints, and team check-in reviews.',
    capabilities: [
      'Create, configure, archive, and duplicate project boards',
      'Manage board members and project-level role assignments',
      'Create, reorder, and configure lists and tasks',
      'Review daily check-ins and approve leave requests',
      'View and export project and team reports'
    ]
  },
  {
    id: 'team-lead',
    name: 'Team Lead',
    rank: 50,
    editable: true,
    summary: 'Coordinates day-to-day board execution, list structure, task assignments, and progress reviews.',
    capabilities: [
      'Create, edit, and reorder lists within assigned projects',
      'Create, edit, move, assign, and complete tasks',
      'Review daily check-ins and moderate board discussions',
      'Manage sprints, milestones, epics, and custom fields',
      'View project and team performance reports'
    ]
  },
  {
    id: 'team-member',
    name: 'Team Member',
    rank: 40,
    editable: true,
    summary: 'Collaborates on assigned projects, manages tasks, submits daily check-ins, and logs time.',
    capabilities: [
      'Create, edit, move, and complete tasks on shared boards',
      'Add checklists, comments, and file attachments',
      'Submit Daily Tracker check-ins and leave requests',
      'Log personal time entries and maintain private notes',
      'Manage personal notifications and active sessions'
    ]
  },
  {
    id: 'viewer',
    name: 'Viewer',
    rank: 20,
    editable: true,
    summary: 'Read-only access to assigned projects, tasks, discussions, and dashboards.',
    capabilities: [
      'View project boards, lists, cards, and saved views',
      'Read comments, file attachments, and activity timelines',
      'Watch tasks and receive relevant notifications',
      'View project dashboards without modifying board state',
      'Manage personal notes and active sessions'
    ]
  },
  {
    id: 'auditor',
    name: 'Auditor',
    rank: 15,
    editable: true,
    summary: 'Read-only compliance and auditing role across all workspace projects, reports, and audit logs.',
    capabilities: [
      'Access all workspace projects in read-only mode',
      'Inspect and export full workspace audit logs',
      'View and export all project and executive reports',
      'Review archived items, activity history, and time logs',
      'Cannot create, edit, or delete operational tasks'
    ]
  },
  {
    id: 'guest',
    name: 'Guest',
    rank: 10,
    editable: true,
    summary: 'Restricted external collaborator with access limited to explicitly shared boards.',
    capabilities: [
      'View explicitly shared project boards and tasks',
      'Read and post comments on shared cards',
      'View attached files and task labels',
      'Watch shared tasks for status updates',
      'Cannot view workspace directory or other boards'
    ]
  }
];

export const SECURITY_CONTROLS = [
  {
    id: 'totp-2fa',
    title: 'Two-Factor Authentication',
    description:
      'TOTP authenticator enrollment with QR setup, backup verification, and enforced 2FA login verification.',
    verifiedIn: 'server/src/routes/auth.js'
  },
  {
    id: 'session-control',
    title: 'Active Session Management',
    description:
      'Track active devices and revoke individual or all sessions from account security settings.',
    verifiedIn: 'server/src/routes/auth.js'
  },
  {
    id: 'audit-trail',
    title: 'Comprehensive Audit Trail',
    description:
      'Every workspace, role, member, card, and security event is captured with actor, timestamp, and metadata.',
    verifiedIn: 'server/src/middleware/auditSafetyNet.js'
  },
  {
    id: 'rbac-matrix',
    title: 'Granular Role-Based Access',
    description:
      '140 permission keys across 8 system roles plus custom workspace roles evaluated on every API route.',
    verifiedIn: 'server/src/rbac/registry.js'
  },
  {
    id: 'tenant-isolation',
    title: 'Company Data Isolation',
    description:
      'Tenant-scoped databases and storage paths keep each organization’s workspaces, boards, and files separated.',
    verifiedIn: 'server/src/db/tenantManager.js'
  },
  {
    id: 'push-alerts',
    title: 'Web Push & Live Alerts',
    description:
      'Real-time Socket.io board sync and Firebase Cloud Messaging web push notifications with per-device revocation.',
    verifiedIn: 'server/src/routes/push.js'
  },
  {
    id: 'export-controls',
    title: 'Permission-Gated Exports',
    description:
      'Report and audit log exports require explicit export permissions and are logged in the audit trail.',
    verifiedIn: 'server/src/routes/auditEventsController.js'
  }
];

export const FAQ_ITEMS = [
  {
    q: 'How does TaskFlow isolate data between companies?',
    a: 'Each organization operates inside its own tenant boundary with tenant-scoped storage and database isolation, ensuring workspaces, boards, files, and audit logs remain separated across companies.'
  },
  {
    q: 'Can we create custom roles beyond the eight system roles?',
    a: 'Yes. In addition to Owner, Admin, Project Manager, Team Lead, Team Member, Viewer, Auditor, and Guest, workspace administrators with role permissions can create and edit custom roles using the permission matrix.'
  },
  {
    q: 'How does the Daily Tracker categorize team status?',
    a: 'Daily Tracker organizes team execution into five fixed states: On track, Blocked / Needs help, Not updated yet, On leave, and No tasks assigned, giving leads immediate visibility without manual spreadsheets.'
  },
  {
    q: 'What happens when a card moves directly from To Do to Done?',
    a: 'Direct moves remain frictionless. TaskFlow preserves timeline accuracy by automatically backfilling skipped intermediate stage timestamps while keeping backward-move resets intact.'
  },
  {
    q: 'Does TaskFlow support two-factor authentication and session revocation?',
    a: 'Yes. Users can enable TOTP two-factor authentication, view active sessions, and revoke individual or all other sessions directly from their account settings.'
  },
  {
    q: 'How are real-time updates and notifications delivered?',
    a: 'Board updates, card movements, comments, and sidebar task counts synchronize over Socket.io in real time, complemented by in-app notification badges, sound alerts, and optional Web Push notifications.'
  },
  {
    q: 'Can we export project reports and audit logs?',
    a: 'Yes. Users with report or audit export permissions can export structured CSV or XLSX reports and audit timelines for compliance and management review.'
  }
];
