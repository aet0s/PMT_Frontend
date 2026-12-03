// client/src/components/Reports/teamContributionConfig.js
// Single frontend source of truth for Team Contribution metric definitions, formatting, and thresholds.

export const TEAM_CONTRIBUTION_THRESHOLDS = {
  onTimeMinPct: 70,
  onTimeMinCompleted: 5,
  minQualifyingForOnTime: 3,
  minReviewsForAvg: 3,
  reviewWaitingDaysThreshold: 3
};

export const METRIC_DEFINITIONS = [
  {
    key: 'open_now',
    lane: 'delivery',
    label: 'Open now',
    shortTip: 'Active non-archived cards currently assigned to this member.',
    description: 'Current snapshot of non-archived, non-done cards assigned to this person right now.'
  },
  {
    key: 'done_in_period',
    lane: 'delivery',
    label: 'Done in period',
    shortTip: 'Cards completed by this member during the selected period.',
    description: 'Cards credited to this person (via completion record) whose completion date falls in the selected period.'
  },
  {
    key: 'on_time_pct',
    lane: 'delivery',
    label: 'On time %',
    shortTip: 'Share of dated completions finished on or before their due date (n/a if < 3 dated cards).',
    description: 'Among non-archived cards completed in the period that have a due date, the percentage finished on or before due date. Shows n/a when fewer than 3 qualify.'
  },
  {
    key: 'overdue_now',
    lane: 'delivery',
    label: 'Overdue now',
    shortTip: 'Open non-archived cards currently past their due date.',
    description: 'Current snapshot of open, non-archived cards assigned to this person whose due date has passed.'
  },
  {
    key: 'cards_raised',
    lane: 'quality',
    label: 'Cards raised',
    shortTip: 'Cards created or assigned to others in the period (excludes self-assigned & archived).',
    description: 'Cards created or assigned to at least one other teammate during the period, counted by creation/assignment date. Self-assigned and archived cards are excluded.'
  },
  {
    key: 'verified_closed',
    lane: 'quality',
    label: 'Verified & closed',
    shortTip: 'Cards moved to Done or closed by this member when someone else did the work.',
    description: 'Non-archived cards moved to a Done/Closed list by this person when they are not the credited assignee, counted by move date.'
  },
  {
    key: 'sent_back',
    lane: 'quality',
    label: 'Sent back for rework',
    shortTip: 'Cards moved from Review/QA back to an active list (neutral quality signal).',
    description: 'Non-archived cards moved by this person from a Review/QA/Test list back to a non-done list during the period. Never treated as negative.'
  },
  {
    key: 'waiting_on_others',
    lane: 'quality',
    label: 'Waiting on others',
    shortTip: 'Open cards raised by this member currently in To Do or In Progress.',
    description: 'Current snapshot of open cards raised by this person that are sitting in To Do or In Progress waiting on assignees (neutral info).'
  },
  {
    key: 'avg_review_hours',
    lane: 'quality',
    label: 'Avg review time',
    shortTip: 'Average time between entering Review and moving out (n/a if < 3 reviews).',
    description: 'Average time between a card entering a Review/QA list and this person moving it to Done or back to rework. Shows n/a when fewer than 3 reviews.'
  }
];

export function formatReviewDuration(hours) {
  if (hours === null || hours === undefined || Number.isNaN(Number(hours))) return 'n/a';
  const h = Number(hours);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m`;
  if (h < 24) return `${Math.round(h * 10) / 10}h`;
  const days = Math.round((h / 24) * 10) / 10;
  return `${days}d`;
}
