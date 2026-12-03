// client/src/components/Reports/reportsUtils.js
// Safe formatting and spreadsheet formula injection prevention utilities

import { formatDate } from '../../lib/dateFormat.js';

/**
 * Escapes a cell value for CSV output and prevents spreadsheet formula injection.
 * Any untrusted string starting with '=', '+', '-', or '@' is prepended with a single quote.
 */
export function escapeCsvValue(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val);
  // Formula injection prevention (OWASP CSV Injection)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Strips HTML tags, removes <img> elements completely (including inline base64 images),
 * unescapes common HTML entities, and normalizes whitespace into single-line clean plain text.
 */
export function stripHtmlToText(html) {
  if (!html) return '';
  let text = String(html);
  // Remove <img> elements completely to prevent image markup or large base64 data in CSV
  text = text.replace(/<img[^>]*>/gi, '');
  // Replace break and paragraph tags with spaces
  text = text.replace(/<br\s*\/?>/gi, ' ');
  text = text.replace(/<\/(p|div|li|tr|h[1-6])>/gi, ' ');
  // Strip all other HTML tags
  text = text.replace(/<[^>]+>/g, '');
  // Decode HTML entities
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  // Normalize whitespace: replace newlines, carriage returns, and multiple spaces with a single space
  return text.replace(/\s+/g, ' ').trim();
}

export function formatPercent(val) {
  if (val === null || val === undefined || isNaN(val)) return '0%';
  return `${Math.round(Number(val) * 10) / 10}%`;
}

export function formatNumber(val) {
  if (val === null || val === undefined || isNaN(val)) return '0';
  return Number(val).toLocaleString('en-US');
}

export function formatDays(val) {
  if (val === null || val === undefined || isNaN(val) || Number(val) === 0) return '0 days';
  const num = Math.round(Number(val) * 10) / 10;
  return `${num} ${num === 1 ? 'day' : 'days'}`;
}

/**
 * Generates and downloads the full workspace CSV report safely.
 */
export function exportWorkspaceReportCsv({ reportsData, workspace, selectedBoardId, selectedTimeframe, canViewTeam }) {
  if (!reportsData) return;

  const summary = reportsData.summary || {};
  const boards = reportsData.boards_breakdown || [];
  const members = canViewTeam ? (reportsData.members_workload || []) : [];
  const overdue = reportsData.overdue_tasks_list || [];
  const allTasks = reportsData.all_tasks_list || [];

  let csv = `sep=,\n`;
  csv += `WORKSPACE MANAGEMENT REPORT\n`;
  csv += `Workspace,${escapeCsvValue(reportsData.workspace?.name || workspace?.name || 'Workspace')}\n`;
  csv += `Generated At,${escapeCsvValue(new Date().toISOString())}\n`;
  csv += `Board Filter,${escapeCsvValue(selectedBoardId === 'all' ? 'All Boards' : selectedBoardId)}\n`;
  csv += `Timeframe,${escapeCsvValue(selectedTimeframe)}\n\n`;

  // Section 1: Summary KPIs
  csv += `WORKSPACE SUMMARY METRICS\n`;
  csv += `Total Tasks,Completed Tasks,Archived Tasks,In Progress Tasks,To Do Tasks,Review Tasks,Overdue Tasks,Due Soon Tasks,Unassigned Tasks,Completion Rate,Overdue Rate,Avg Cycle Time\n`;
  csv += `${summary.total_tasks || 0},${summary.completed_tasks || 0},${summary.archived_tasks || 0},${summary.in_progress_tasks || 0},${summary.todo_tasks || 0},${summary.review_tasks || 0},${summary.overdue_tasks || 0},${summary.due_soon_tasks || 0},${summary.unassigned_tasks || 0},${formatPercent(summary.completion_rate)},${formatPercent(summary.overdue_rate)},${formatDays(summary.avg_cycle_days)}\n\n`;

  // Section 2: Board Breakdowns
  csv += `PROJECT & BOARD PERFORMANCE\n`;
  csv += `Board Name,Workspace,Total Tasks,To Do,In Progress,Review,Completed,Archived,Overdue,Completion Rate\n`;
  boards.forEach((b) => {
    csv += `${escapeCsvValue(b.name)},${escapeCsvValue(b.workspace_name || '')},${b.total_tasks || 0},${b.todo_tasks || 0},${b.in_progress_tasks || 0},${b.review_tasks || 0},${b.completed_tasks || 0},${b.archived_tasks || 0},${b.overdue_tasks || 0},${formatPercent(b.completion_rate)}\n`;
  });
  csv += `\n`;

  // Section 3: Team Workload (if permitted)
  if (canViewTeam && members.length > 0) {
    csv += `TEAM REPORT (DELIVERY & QA)\n`;
    csv += `Name,Email,Role,Member Type,Status,Assigned,Completed,Open,Overdue,Completion %,Raised for Others,Verified/Closed,Awaiting Verification,QA Open Overdue,Resolution %,Own Tasks,Summary\n`;
    members.forEach((m) => {
      const mt = m.is_tester ? 'QA' : 'Delivery';
      const met = m.metrics || {};
      const st = m.status?.label || '';
      if (m.is_tester) {
        const resPct = met.resolution_pct === null || met.resolution_pct === undefined ? 'n/a' : `${met.resolution_pct}%`;
        csv += `${escapeCsvValue(m.name)},${escapeCsvValue(m.email)},${escapeCsvValue(m.role || 'Member')},${mt},${escapeCsvValue(st)},,,,,,${met.raised || 0},${met.verified_closed || 0},${met.awaiting_verification || 0},${met.open_overdue || 0},${escapeCsvValue(resPct)},${met.own_tasks || 0},${escapeCsvValue(m.summary || '')}\n`;
      } else {
        const compPct = met.completion_pct === null || met.completion_pct === undefined ? 'n/a' : `${met.completion_pct}%`;
        csv += `${escapeCsvValue(m.name)},${escapeCsvValue(m.email)},${escapeCsvValue(m.role || 'Member')},${mt},${escapeCsvValue(st)},${met.assigned || 0},${met.completed || 0},${met.open || 0},${met.overdue || 0},${escapeCsvValue(compPct)},,,,,,,${escapeCsvValue(m.summary || '')}\n`;
      }
    });
    csv += `\n`;
  }

  // Section 4: Overdue Tasks
  if (overdue.length > 0) {
    csv += `OVERDUE TASKS REQUIRING ATTENTION\n`;
    csv += `Task Title,Description,Workspace,Board,List,Created Date,Due Date,Days Overdue,Assignees\n`;
    overdue.forEach((t) => {
      const assigneesStr = canViewTeam ? (t.members || []).map((m) => m.name).join('; ') : '';
      const cleanDesc = stripHtmlToText(t.description);
      csv += `${escapeCsvValue(t.title)},${escapeCsvValue(cleanDesc)},${escapeCsvValue(t.workspace_name || '')},${escapeCsvValue(t.board_name)},${escapeCsvValue(t.list_name)},${escapeCsvValue(t.created_at ? formatDate(t.created_at) : '')},${escapeCsvValue(t.due_date ? formatDate(t.due_date) : '')},${t.days_overdue || 0},${escapeCsvValue(assigneesStr)}\n`;
    });
    csv += `\n`;
  }

  // Section 5: All Tasks & Deliverables Inventory
  if (allTasks.length > 0) {
    csv += `ALL TASKS & DELIVERABLES INVENTORY\n`;
    csv += `Task Title,Description,Workspace,Board,List,Stage,Status,Created Date,Due Date,Assignees\n`;
    allTasks.forEach((t) => {
      let status = 'In Progress';
      if (t.is_complete || t.stage === 'done') status = t.is_archived ? 'Completed (Archived)' : 'Completed';
      else if (t.is_archived) status = 'Archived';
      else if (t.is_overdue) status = 'Overdue';
      else if (t.stage === 'todo') status = 'To Do';
      else if (t.stage === 'review') status = 'In Review';
      else if (t.is_due_soon) status = 'Due Soon';

      const assigneesStr = canViewTeam ? (t.members || []).map((m) => m.name).join('; ') : '';
      const cleanDesc = stripHtmlToText(t.description);
      csv += `${escapeCsvValue(t.title)},${escapeCsvValue(cleanDesc)},${escapeCsvValue(t.workspace_name || '')},${escapeCsvValue(t.board_name)},${escapeCsvValue(t.list_name)},${escapeCsvValue(t.stage || 'in_progress')},${escapeCsvValue(status)},${escapeCsvValue(t.created_at ? formatDate(t.created_at) : '')},${escapeCsvValue(t.due_date ? formatDate(t.due_date) : 'No due date')},${escapeCsvValue(assigneesStr)}\n`;
    });
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const safeWorkspaceName = (workspace?.name || 'workspace').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
  link.setAttribute('download', `${safeWorkspaceName}-report-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads individual member dossier CSV report safely.
 */
export function exportMemberDossierCsv({ member, workspace, cards = [] }) {
  if (!member) return;

  const met = member.metrics || {};
  const mt = member.is_tester ? 'QA / Tester' : 'Delivery';

  let csv = `sep=,\n`;
  csv += `MEMBER PERFORMANCE REPORT\n`;
  csv += `Name,${escapeCsvValue(member.name)}\n`;
  csv += `Email,${escapeCsvValue(member.email)}\n`;
  csv += `Role,${escapeCsvValue(member.role || 'Member')}\n`;
  csv += `Member Type,${escapeCsvValue(mt)}\n`;
  csv += `Status,${escapeCsvValue(member.status?.label || '')}\n`;
  csv += `Summary,${escapeCsvValue(member.summary || '')}\n`;
  csv += `Workspace,${escapeCsvValue(workspace?.name || 'Workspace')}\n`;
  if (member.is_tester) {
    csv += `Raised for Others,${met.raised || 0}\n`;
    csv += `Verified/Closed,${met.verified_closed || 0}\n`;
    csv += `Awaiting Verification,${met.awaiting_verification || 0}\n`;
    csv += `Open Overdue,${met.open_overdue || 0}\n`;
    csv += `Resolution %,${met.resolution_pct === null || met.resolution_pct === undefined ? 'n/a' : `${met.resolution_pct}%`}\n`;
    csv += `Own Tasks,${met.own_tasks || 0}\n\n`;
  } else {
    csv += `Assigned,${met.assigned || 0}\n`;
    csv += `Completed,${met.completed || 0}\n`;
    csv += `Open,${met.open || 0}\n`;
    csv += `Overdue,${met.overdue || 0}\n`;
    csv += `Completion %,${met.completion_pct === null || met.completion_pct === undefined ? 'n/a' : `${met.completion_pct}%`}\n\n`;
  }

  csv += `CARDS\n`;
  csv += `Task Title,Workspace,Board,List,Stage,Status,Due Date,Assignees\n`;
  (cards || []).forEach((t) => {
    const assigneesStr = (t.assignees || []).map((a) => a.name).join('; ');
    csv += `${escapeCsvValue(t.title)},${escapeCsvValue(t.workspace_name || '')},${escapeCsvValue(t.board_name)},${escapeCsvValue(t.list_name)},${escapeCsvValue(t.stage || '')},${escapeCsvValue(t.status_chip || '')},${escapeCsvValue(t.due_date ? formatDate(t.due_date) : 'No due date')},${escapeCsvValue(assigneesStr)}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const safeUserName = (member.name || 'user').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
  link.setAttribute('download', `${safeUserName}-workload-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
