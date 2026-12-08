// client/src/lib/landingConfig.js
// Centralized copy, configuration, and verifiable product claims for the TaskFlow landing page.
// Owner-confirmed fields (company name, domain, contact email, legal links) are isolated here.

export const LANDING_SITE_CONFIG = {
  brandName: 'Meridian',
  domain: 'https://meridian.solarman.in',
  // To be confirmed by owner before production launch:
  companyName: 'Solarman Engineering Project Pvt. Ltd.',
  contactEmail: 'support@solarman.in',
  certificationNote: null, // No unverified compliance badges displayed
  privacyHref: '#security', // Update when dedicated /privacy route is added
  termsHref: '#security',   // Update when dedicated /terms route is added
};

export const NAV_LINKS = [
  { label: 'Product', href: '#scrollytelling' },
  { label: 'Features', href: '#bento' },
  { label: 'Roles', href: '#roles' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

export const CAPABILITY_STRIP_ITEMS = [
  { id: 'rbac', label: 'Role-based permissions', icon: 'shield-check' },
  { id: 'audit', label: 'Complete audit trail', icon: 'clipboard-check' },
  { id: '2fa', label: 'Two-factor authentication', icon: 'smartphone-lock' },
  { id: 'isolation', label: 'Separate data per company', icon: 'building' },
];

export const DAILY_TRACKER_STATES = [
  { key: 'on_track', label: 'On track', count: 14, tone: 'success' },
  { key: 'blocked', label: 'Blocked / Needs help', count: 2, tone: 'danger' },
  { key: 'not_updated', label: 'Not updated yet', count: 3, tone: 'warning' },
  { key: 'on_leave', label: 'On leave', count: 1, tone: 'info' },
  { key: 'no_tasks', label: 'No tasks', count: 2, tone: 'neutral' },
];

export const STORY_STEPS = [
  {
    id: 'plan',
    number: '1',
    title: 'Plan on boards',
    description: 'Structure deliverables into clear stages, milestones, and due dates.',
    caption: 'Step 1: Kanban Board',
  },
  {
    id: 'assign',
    number: '2',
    title: 'Assign and collaborate',
    description: 'Clarify ownership across engineering, QA, and operations leads.',
    caption: 'Step 2: Card Detail & Thread',
  },
  {
    id: 'track',
    number: '3',
    title: 'Track the day',
    description: 'Monitor daily team status and surface blocked work early.',
    caption: 'Step 3: Daily Team Tracker',
  },
  {
    id: 'control',
    number: '4',
    title: 'Stay in control',
    description: 'Enforce role permissions and verify every change in the audit log.',
    caption: 'Step 4: Permissions & Audit Log',
  },
  {
    id: 'report',
    number: '5',
    title: 'Report and decide',
    description: 'Review completion trends and delivery readiness across departments.',
    caption: 'Step 5: Delivery Reports',
  },
];

export const ROLES_DATA = [
  {
    key: 'owner',
    title: 'Owner',
    shortDesc: 'Full org control',
    subtitle: 'Holds full administrative and security governance over the company workspace.',
    capabilities: [
      'Configure organization-wide two-factor authentication and session policies.',
      'Full administrative control over all company workspaces, boards, and members.',
      'Assign or revoke Admin and Auditor roles across departments.',
      'Export complete workspace audit trails and compliance archives.',
    ],
  },
  {
    key: 'admin',
    title: 'Admin',
    shortDesc: 'Users & security',
    subtitle: 'Manages user onboarding, role assignments, and workspace security controls.',
    capabilities: [
      'Invite team members, assign roles, and deactivate departed accounts.',
      'Inspect and revoke active user sessions across devices.',
      'Configure project boards, lists, and custom workspace roles.',
      'Review organization audit logs for operational oversight.',
    ],
  },
  {
    key: 'pm',
    title: 'Project Manager',
    shortDesc: 'Delivery & boards',
    subtitle: 'Manages project boards, milestone schedules, and cross-functional assignments.',
    capabilities: [
      'Create and configure project kanban boards and workflow columns.',
      'Assign tasks, set due dates, and update milestone priorities.',
      'Review daily team tracker updates and resolve flagged blockers.',
      'Export project delivery reports for leadership review.',
    ],
  },
  {
    key: 'lead',
    title: 'Team Lead',
    shortDesc: 'Sprint execution',
    subtitle: 'Coordinates day-to-day execution and unblocks engineering or field teams.',
    capabilities: [
      'Break down project milestones into assignable tasks.',
      'Monitor daily tracker states for assigned team members.',
      'Escalate blocked items and reassign workloads within the team.',
      'Update task statuses and review completed deliverables.',
    ],
  },
  {
    key: 'member',
    title: 'Team Member',
    shortDesc: 'Tasks & tracker',
    subtitle: 'Executes assigned tasks, updates daily status, and maintains personal notes.',
    capabilities: [
      'Move assigned tasks across board columns as work progresses.',
      'Submit daily check-in status (On track, Blocked / Needs help, or On leave).',
      'Maintain private personal sticky notes for daily planning.',
      'Receive notifications on task mentions and due-date changes.',
    ],
  },
  {
    key: 'viewer',
    title: 'Viewer',
    shortDesc: 'Read-only boards',
    subtitle: 'Provides read-only visibility for stakeholders and senior leadership.',
    capabilities: [
      'View project kanban boards, task details, and due dates.',
      'Monitor delivery progress and completion dashboards.',
      'Inspect board activity without modifying project records.',
      'Cannot create, edit, or delete tasks, boards, or settings.',
    ],
  },
  {
    key: 'auditor',
    title: 'Auditor',
    shortDesc: 'Logs & compliance',
    subtitle: 'Dedicated compliance role with read-only access to activity and security logs.',
    capabilities: [
      'Inspect chronological audit logs across all workspace actions.',
      'Verify two-factor enforcement and active session records.',
      'Export timestamped audit histories and delivery reports.',
      'Cannot modify project boards, tasks, or user permissions.',
    ],
  },
  {
    key: 'guest',
    title: 'Guest',
    shortDesc: 'Scoped project',
    subtitle: 'Scoped collaborator access for external vendors or PSU/government reviewers.',
    capabilities: [
      'View and comment only on explicitly shared project boards.',
      'Track assigned external deliverables and due dates.',
      'Cannot view other company projects, team trackers, or directories.',
      'Subject to the workspace two-factor and session timeout rules.',
    ],
  },
];

export const SECURITY_ITEMS = [
  {
    id: '2fa',
    icon: 'smartphone-lock',
    title: 'Two-factor authentication',
    description:
      'Enforce authenticator-based verification across all member and administrator accounts before workspace access is granted.',
  },
  {
    id: 'sessions',
    icon: 'monitor-smartphone',
    title: 'Session management',
    description:
      'Inspect active device sessions by location and browser, and revoke individual or organization-wide sessions immediately.',
  },
  {
    id: 'audit',
    icon: 'history',
    title: 'Audit trail',
    description:
      'Every permission change, task transition, and sign-in event is recorded with timestamp and actor identity.',
  },
  {
    id: 'tenant',
    icon: 'database',
    title: 'Separate data per company',
    description:
      'Each organization operates within an isolated workspace boundary so projects, notes, and logs never cross tenant lines.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'Create your company workspace',
    description:
      'Provision an isolated environment for your organization and configure security defaults.',
  },
  {
    step: '2',
    title: 'Invite your team and assign roles',
    description:
      'Add department leads, engineers, and auditors with clear role-based boundaries.',
  },
  {
    step: '3',
    title: 'Plan and track work',
    description:
      'Organize deliverables on boards, monitor daily progress, and review audit reports.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-data-isolation',
    question: 'How is company data separated in Meridian?',
    answer:
      'Every organization operates within its own isolated workspace. Boards, tasks, personal notes, and audit logs are strictly scoped to the company boundary and are never shared across tenants.',
  },
  {
    id: 'faq-contractors',
    question: 'Can we restrict what external contractors or auditors see?',
    answer:
      'Yes. The Guest role limits access to explicitly assigned project boards, while the Auditor role provides read-only visibility into compliance records and audit logs without edit permissions.',
  },
  {
    id: 'faq-2fa',
    question: 'Is two-factor authentication mandatory for all users?',
    answer:
      'Workspace Owners and Admins can enforce two-factor authentication organization-wide or configure security policies from the security settings panel.',
  },
  {
    id: 'faq-tracker',
    question: 'How does the Daily Tracker differ from kanban boards?',
    answer:
      'Kanban boards track deliverables over the lifecycle of a project. The Daily Tracker gives delivery managers a single daily summary of who is on track, blocked, not updated yet, on leave, or has no tasks.',
  },
  {
    id: 'faq-notes',
    question: 'Are personal notes visible to managers or administrators?',
    answer:
      'No. Personal notes are private to the individual user account and are intended for personal reminders and meeting preparation.',
  },
  {
    id: 'faq-audit',
    question: 'What events are captured in the audit log?',
    answer:
      'The audit log records user invitations, role changes, security policy updates, board creation or archival, task status transitions, and session revocations.',
  },
];

export function mapProgressToStep(progress, totalSteps = STORY_STEPS.length) {
  if (!Number.isFinite(progress) || totalSteps <= 1) return 0;
  const clamped = Math.max(0, Math.min(0.9999, progress));
  return Math.min(totalSteps - 1, Math.floor(clamped * totalSteps));
}
