// client/src/lib/landingDataV3.js
// Verified product facts, counts, and structured copy for TaskFlow Landing V3.
// Every metric is sourced directly from server/src/rbac/registry.js or verified application modules.

export const SHOW_TESTIMONIALS = false;

export const VERIFIED_METRICS = [
  {
    id: 'roles',
    value: 8,
    suffix: '',
    label: 'Built-in RBAC roles',
    detail: 'Owner, Admin, Project Manager, Team Lead, Team Member, Viewer, Auditor, and Guest.',
    source: 'server/src/rbac/registry.js (SYSTEM_ROLES)',
  },
  {
    id: 'permissions',
    value: 86,
    suffix: '',
    label: 'Active granular permissions',
    detail: 'Scoped across company governance, workspaces, boards, tasks, check-ins, and audit trails.',
    source: 'server/src/rbac/registry.js (PERMISSIONS where !planned)',
  },
  {
    id: 'tracker-states',
    value: 5,
    suffix: '',
    label: 'Daily Tracker states',
    detail: 'On track, Blocked, Not updated yet, On leave, and No tasks — zero ambiguity.',
    source: 'server/src/services/dailyTrackerService.js (STATE_CODES)',
  },
  {
    id: 'modules',
    value: 9,
    suffix: '',
    label: 'Integrated modules',
    detail: 'Unified in one tenant-isolated workspace without third-party glue.',
    source: 'client/src/App.jsx & server/src/routes/*',
  },
];

export const WORKFLOW_STAGES = [
  {
    id: 'boards',
    numeral: '01',
    eyebrow: 'Plan on boards',
    title: 'Structure every deliverable into clear stages.',
    outcome: 'Kanban boards with custom lists, WIP limits, due dates, labels, and checklists.',
    clip: 'c2-boards',
    poster: '/landing-media/posters/c2-boards.webp',
    screenshot: '/landing-media/screenshots/board.webp',
  },
  {
    id: 'collaborate',
    numeral: '02',
    eyebrow: 'Assign & collaborate',
    title: 'Keep ownership and context inside every card.',
    outcome: 'Assignees, @mention threads, file previews, and checklist sign-offs in one place.',
    clip: 'c3-collaborate',
    poster: '/landing-media/posters/c3-collaborate.webp',
    screenshot: '/landing-media/screenshots/card-detail.webp',
  },
  {
    id: 'tracker',
    numeral: '03',
    eyebrow: 'Daily Tracker',
    title: 'Surface blockers before they slip a milestone.',
    outcome: 'One-tap member updates and a 5-state People view with reviewer acknowledgement.',
    clip: 'c4-daily-tracker',
    poster: '/landing-media/posters/c4-daily-tracker.webp',
    screenshot: '/landing-media/screenshots/daily-tracker.webp',
  },
  {
    id: 'governance',
    numeral: '04',
    eyebrow: 'Roles & Audit',
    title: 'Enforce least privilege and verify every change.',
    outcome: '8 system roles, custom role editor, and tamper-evident HMAC-SHA256 audit logs.',
    clip: 'c5-roles-audit',
    poster: '/landing-media/posters/c5-roles-audit.webp',
    screenshot: '/landing-media/screenshots/audit-log.webp',
  },
  {
    id: 'reports',
    numeral: '05',
    eyebrow: 'Delivery Reports',
    title: 'Review throughput and readiness without spreadsheets.',
    outcome: 'Stage cycle metrics, completion trends, and clean CSV/JSON exports.',
    clip: 'c6-reports',
    poster: '/landing-media/posters/c6-reports.webp',
    screenshot: '/landing-media/screenshots/reports.webp',
  },
];

export const MODULES_LIST = [
  {
    id: 'boards',
    title: 'Kanban Boards',
    tagline: 'Visual delivery pipelines with WIP limits & Done lists',
    description: 'Organize projects into customizable columns, filter by assignee or label, and track stage transitions.',
    screenshot: '/landing-media/screenshots/board.webp',
    clip: 'c2-boards',
    iconType: 'board',
  },
  {
    id: 'mytasks',
    title: 'My Tasks',
    tagline: 'Personal execution queue across all workspaces',
    description: 'Every assigned card sorted by due date, urgency, and board so contributors know what matters today.',
    screenshot: '/landing-media/screenshots/my-tasks.webp',
    clip: 'c8-mytasks',
    iconType: 'tasks',
  },
  {
    id: 'tracker',
    title: 'Daily Tracker',
    tagline: '5-state daily check-ins & leave awareness',
    description: 'Replace status meetings with structured daily updates and a live People view for leads.',
    screenshot: '/landing-media/screenshots/daily-tracker.webp',
    clip: 'c4-daily-tracker',
    iconType: 'tracker',
  },
  {
    id: 'notes',
    title: 'Sticky Notes',
    tagline: 'Private freeform canvas for quick reminders',
    description: 'Pin pastel notes, resize and arrange ideas on an infinite personal board.',
    screenshot: '/landing-media/screenshots/notes.webp',
    clip: 'c7-notes',
    iconType: 'notes',
  },
  {
    id: 'roles',
    title: 'Roles & Permissions',
    tagline: '8 system roles + custom role builder',
    description: 'Grant exact capabilities across 86 active permissions with prerequisite enforcement.',
    screenshot: '/landing-media/screenshots/roles.webp',
    clip: 'c5-roles-audit',
    iconType: 'roles',
  },
  {
    id: 'audit',
    title: 'Audit Log',
    tagline: 'HMAC-SHA256 chained event ledger',
    description: 'Filterable organization history capturing role edits, membership changes, and card lifecycle events.',
    screenshot: '/landing-media/screenshots/audit-log.webp',
    clip: 'c5-roles-audit',
    iconType: 'audit',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    tagline: 'Real-time @mentions, due alerts & web push',
    description: 'Instant in-app bell alerts, configurable mutes, and browser push notifications.',
    screenshot: '/landing-media/screenshots/notifications.webp',
    clip: 'c3-collaborate',
    iconType: 'bell',
  },
  {
    id: 'reports',
    title: 'Delivery Reports',
    tagline: 'Velocity curves, overdue tracking & exports',
    description: 'Inspect project health across boards and export structured reports for leadership reviews.',
    screenshot: '/landing-media/screenshots/reports.webp',
    clip: 'c6-reports',
    iconType: 'reports',
  },
  {
    id: 'security',
    title: 'Security & Isolation',
    tagline: 'Per-company database, 2FA & session revocation',
    description: 'Each registered organization runs in an isolated database with TOTP 2FA and device session control.',
    screenshot: '/landing-media/screenshots/workspace-settings.webp',
    clip: 'c5-roles-audit',
    iconType: 'shield',
  },
];

export const USE_CASES = [
  {
    id: 'it-delivery',
    eyebrow: 'IT Delivery Teams',
    title: 'Ship sprint commitments with clear ownership.',
    bullets: [
      'Move engineering tickets across Backlog, In Progress, In Review, and Done with WIP limits.',
      'Keep PR checklists, architecture specs, and @mention threads attached to every card.',
      'Spot blocked engineers in seconds through the Daily Tracker People view.',
    ],
    screenshot: '/landing-media/screenshots/board.webp',
    badge: 'Engineering & QA',
  },
  {
    id: 'engineering-epc',
    eyebrow: 'Engineering & EPC Firms',
    title: 'Coordinate multi-site packages and client sign-offs.',
    bullets: [
      'Separate internal engineering workspaces from scoped Client Delivery boards.',
      'Invite external reviewers as Guests or custom Client Reviewer roles on specific boards only.',
      'Attach drawings, PDF specifications, and milestone checklists with full file history.',
    ],
    screenshot: '/landing-media/screenshots/home-workspaces.webp',
    badge: 'Field & Design Offices',
  },
  {
    id: 'gov-psu',
    eyebrow: 'Government & PSU Project Offices',
    title: 'Accountability backed by tamper-evident audit logs.',
    bullets: [
      'Dedicated Auditor role with read-only visibility and full audit log export.',
      'Enforce organization-wide two-factor authentication and active session revocation.',
      'Isolated tenant database per organization for clean data boundaries.',
    ],
    screenshot: '/landing-media/screenshots/audit-log.webp',
    badge: 'Governance & Oversight',
  },
  {
    id: 'pmo-ops',
    eyebrow: 'PMOs & Operations',
    title: 'Cross-workspace visibility without manual status chasing.',
    bullets: [
      'Monitor daily attendance, leave status, and task blockers across all 5 tracker states.',
      'Review delivery velocity and overdue risks across every active board.',
      'Standardize workflows with consistent roles, working-day calendars, and holidays.',
    ],
    screenshot: '/landing-media/screenshots/reports.webp',
    badge: 'Portfolio & PMO',
  },
];

export const SECURITY_PILLARS = [
  {
    title: 'Separate Database per Company',
    description: 'Every company tenant is provisioned with its own dedicated MariaDB database schema—zero shared tenant rows.',
  },
  {
    title: 'Two-Factor Authentication (TOTP)',
    description: 'Authenticator-app 2FA with recovery codes and admin-enforced 2FA policies for privileged workspace roles.',
  },
  {
    title: 'Tamper-Evident Audit Trail',
    description: 'Security and workspace events are recorded in a hash-chained ledger with integrity verification and export.',
  },
  {
    title: 'Active Session Management',
    description: 'Users can inspect active devices, and Admins or Owners can revoke sessions immediately across the org.',
  },
  {
    title: '86 Granular RBAC Permissions',
    description: 'Server-enforced permissions across 8 system roles and custom workspace roles with prerequisite checks.',
  },
  {
    title: 'Real-Time Push & In-App Alerts',
    description: 'Tenant-scoped WebSocket updates and optional web push notifications for mentions, due dates, and blockers.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register your company workspace',
    description: 'Provision an isolated company tenant in seconds with your timezone, working days, and Owner account.',
  },
  {
    step: '02',
    title: 'Structure boards and assign roles',
    description: 'Create workspaces for departments, set up Kanban boards, and invite your team with least-privilege roles.',
  },
  {
    step: '03',
    title: 'Track daily execution and audit',
    description: 'Run one-tap Daily Tracker check-ins, resolve blockers early, and review delivery reports and audit logs.',
  },
];

export const FAQ_V3 = [
  {
    q: 'How is company data isolated in TaskFlow?',
    a: 'TaskFlow uses a multi-tenant database-per-company architecture. When you register an organization, a dedicated MariaDB database is provisioned exclusively for your workspaces, boards, files, and audit logs.',
  },
  {
    q: 'Can we invite external clients or auditors without exposing internal boards?',
    a: 'Yes. The Guest role is scoped strictly to the specific boards they are invited to, and the Auditor role provides read-only governance access with audit log export. You can also build custom roles in the Role Editor.',
  },
  {
    q: 'How does the Daily Tracker work without creating meeting fatigue?',
    a: 'Team members submit a one-tap status (Working on it, Done today, or Blocked) with an optional note directly from their assigned tasks. Leads see all 5 states—On track, Blocked, Not updated yet, On leave, and No tasks—in one People view.',
  },
  {
    q: 'What security controls are included out of the box?',
    a: 'TaskFlow includes TOTP two-factor authentication, recovery codes, per-device session inspection and revocation, server-enforced RBAC across 86 active permissions, and a hash-chained audit event log.',
  },
  {
    q: 'Does TaskFlow support reduced motion and keyboard navigation?',
    a: 'Yes. Both the public landing page and the application respect the OS prefers-reduced-motion setting as well as TaskFlow’s in-app reduced-motion toggle, and all interactive controls support full keyboard navigation.',
  },
  {
    q: 'How do we get started with our team?',
    a: 'Click Get started to register your organization workspace, configure your first project board, and generate invite links for your team members.',
  },
];
