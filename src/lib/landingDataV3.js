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
    eyebrow: 'Audit Log',
    title: 'Verify every workspace change in one ledger.',
    outcome: 'Filterable organization history with hash-chained event records and exportable trails.',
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

export const EVERYDAY_TOOLS = [
  {
    id: 'my-tasks',
    title: 'My Tasks',
    sentence: 'One cross-board queue for every card assigned to you, sorted by urgency.',
    crop: '/landing-media/screenshots/my-tasks.webp',
    width: 2880,
    height: 1800,
    tint: 'bg-landing-wash-blue',
    gridClass: 'lg:col-span-6',
  },
  {
    id: 'notes',
    title: 'Sticky Notes',
    sentence: 'Pin and arrange quick delivery reminders on a personal pastel canvas.',
    crop: '/landing-media/screenshots/notes.webp',
    width: 2880,
    height: 1800,
    tint: 'bg-landing-wash-amber',
    gridClass: 'lg:col-span-6',
  },
  {
    id: 'notifications',
    title: 'Notifications & Push',
    sentence: 'Instant in-app alerts and browser push when teammates @mention or update cards.',
    crop: '/landing-media/screenshots/notifications.webp',
    width: 2880,
    height: 1800,
    tint: 'bg-landing-wash-indigo',
    gridClass: 'lg:col-span-4',
  },
  {
    id: 'calendar',
    title: 'Upcoming Due Dates',
    sentence: 'Spot weekly deadlines across boards on a unified dashboard calendar.',
    crop: '/landing-media/screenshots/home-workspaces.webp',
    width: 2880,
    height: 1800,
    tint: 'bg-landing-wash-cyan',
    gridClass: 'lg:col-span-4',
  },
  {
    id: 'workspaces',
    title: 'Workspaces & Members',
    sentence: 'Separate departments with custom workspace icons, colors, and member avatars.',
    crop: '/landing-media/screenshots/members.webp',
    width: 2880,
    height: 1800,
    tint: 'bg-landing-wash-mint',
    gridClass: 'lg:col-span-4',
  },
];

export const BUILT_FOR_AUDIENCES = [
  {
    id: 'it-delivery',
    title: 'IT Delivery Teams',
    outcome: 'Ship sprint commitments with clear card ownership and WIP limits.',
  },
  {
    id: 'engineering-epc',
    title: 'Engineering & EPC Firms',
    outcome: 'Scope external client reviewers to specific boards without exposing internal packages.',
  },
  {
    id: 'gov-psu',
    title: 'Government & PSU Project Offices',
    outcome: 'Enforce strict least-privilege oversight with read-only Auditor visibility.',
  },
];

export const SECURITY_PILLARS = [
  {
    id: 'isolation',
    title: 'Separate Database per Company',
    description: 'Every organization is provisioned with its own dedicated MariaDB schema—zero shared tenant rows.',
  },
  {
    id: 'totp',
    title: 'Two-Factor Authentication (TOTP)',
    description: 'Authenticator-app 2FA with recovery codes and admin-enforced policies for privileged accounts.',
  },
  {
    id: 'sessions',
    title: 'Active Session Control',
    description: 'Inspect signed-in devices and revoke active sessions across the organization at any time.',
  },
  {
    id: 'crypto',
    title: 'Encrypted API Transport',
    description: 'Hybrid RSA-OAEP and AES-256-GCM request protection with HttpOnly cookie authentication.',
  },
  {
    id: 'password',
    title: 'Strong Credential Policies',
    description: 'Server-validated password complexity, temporary password rotation flags, and timed reset tokens.',
  },
  {
    id: 'invites',
    title: 'Scoped Invite Links',
    description: 'Time-bound, role-pinned invitation tokens with zero unauthenticated workspace discovery.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register your organization',
    description: 'Create your company slug, timezone, and working-day calendar in under a minute.',
  },
  {
    step: '02',
    title: 'Set up your first workspace',
    description: 'Organize departments, configure board columns, and upload your workspace icon.',
  },
  {
    step: '03',
    title: 'Invite your team',
    description: 'Send scoped invitation links and start collaborating immediately.',
  },
];

export const FAQ_V3 = [
  {
    q: 'How is company data isolated in Meridian?',
    a: 'Meridian uses a multi-tenant database-per-company architecture. When you register an organization, a dedicated MariaDB database is provisioned exclusively for your workspaces, boards, files, and audit logs.',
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
    a: 'Meridian includes TOTP two-factor authentication, recovery codes, per-device session inspection and revocation, server-enforced RBAC across 86 active permissions, and a hash-chained audit event log.',
  },
  {
    q: 'Does Meridian support reduced motion and keyboard navigation?',
    a: 'Yes. Both the public landing page and the application respect the OS prefers-reduced-motion setting as well as Meridian’s in-app reduced-motion toggle, and all interactive controls support full keyboard navigation.',
  },
  {
    q: 'How do we get started with our team?',
    a: 'Click Get started to register your organization workspace, configure your first project board, and generate invite links for your team members.',
  },
];
