import { apiFetch } from './client';

export async function getWorkspaces() {
  return apiFetch('/api/workspaces');
}

export async function createWorkspace(name) {
  return apiFetch('/api/workspaces', {
    method: 'POST',
    body: JSON.stringify({ name })
  });
}

export async function updateWorkspace(id, updates) {
  return apiFetch(`/api/workspaces/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export async function deleteWorkspace(id) {
  return apiFetch(`/api/workspaces/${id}`, {
    method: 'DELETE'
  });
}

export async function uploadWorkspaceIcon(workspaceId, file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('purpose', 'workspace_icon');
  formData.append('workspace_id', String(workspaceId));
  const uploadRes = await apiFetch('/api/upload', {
    method: 'POST',
    body: formData
  });
  const fileUrl = uploadRes?.file?.file_url;
  if (!fileUrl) {
    throw new Error('Upload succeeded but no file URL was returned');
  }
  return apiFetch('/api/secure', {
    operation: 'workspaces.icon.set',
    data: {
      workspace_id: workspaceId,
      icon_url: fileUrl
    }
  });
}

export async function removeWorkspaceIcon(workspaceId) {
  return apiFetch('/api/secure', {
    operation: 'workspaces.icon.remove',
    data: {
      workspace_id: workspaceId
    }
  });
}

export async function autoArchiveWorkspaceCards(workspaceId, days = 7) {
  return apiFetch(`/api/workspaces/${workspaceId}/auto-archive`, {
    method: 'POST',
    body: JSON.stringify({ days })
  });
}

export async function getWorkspaceMembers(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/members`);
}

export async function getWorkspaceRoles(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/roles`);
}

export async function updateWorkspaceMember(workspaceId, userId, payload) {
  const body = typeof payload === 'object' && payload !== null && 'role_id' in payload
    ? payload
    : { role_id: payload };
  return apiFetch(`/api/workspaces/${workspaceId}/members/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
}

export async function removeWorkspaceMember(workspaceId, userId) {
  return apiFetch(`/api/workspaces/${workspaceId}/members/${userId}`, {
    method: 'DELETE'
  });
}

export async function getWorkspaceActivity(workspaceId, { page = 1, limit = 20, boardId = null, actionType = 'all', category = 'all', search = '' } = {}) {
  const params = new URLSearchParams();
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));
  if (boardId) params.set('board_id', String(boardId));
  if (actionType && actionType !== 'all') params.set('action_type', actionType);
  if (category && category !== 'all') params.set('category', category);
  if (search) params.set('search', search);

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/activity${query}`);
}

export async function getWorkspaceReports(workspaceId = 'all', { boardId = null, timeframe = 'all', workspaceId: paramWs = null } = {}) {
  const targetWs = (workspaceId && workspaceId !== 'all') ? workspaceId : (paramWs || 'all');
  const params = new URLSearchParams();
  if (boardId && boardId !== 'all') params.set('board_id', String(boardId));
  if (timeframe && timeframe !== 'all') params.set('timeframe', timeframe);
  if (targetWs) params.set('workspace_id', String(targetWs));

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${targetWs}/reports${query}`);
}

export async function getTeamReportPage(workspaceId = 'all', {
  boardId = null,
  timeframe = 'all',
  page = 1,
  limit = 20,
  search = '',
  needsAttentionOnly = false
} = {}) {
  const targetWs = (workspaceId && workspaceId !== 'all') ? workspaceId : 'all';
  const params = new URLSearchParams();
  if (boardId && boardId !== 'all') params.set('board_id', String(boardId));
  if (timeframe && timeframe !== 'all') params.set('timeframe', timeframe);
  if (targetWs) params.set('workspace_id', String(targetWs));
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search && search.trim()) params.set('search', search.trim());
  if (needsAttentionOnly) params.set('needs_attention', '1');

  return apiFetch(`/api/workspaces/${targetWs}/reports/team?${params.toString()}`);
}

export async function getReportMemberDetails(workspaceId = 'all', userId, { boardId = null, timeframe = 'all' } = {}) {
  const targetWs = (workspaceId && workspaceId !== 'all') ? workspaceId : 'all';
  const params = new URLSearchParams();
  if (boardId && boardId !== 'all') params.set('board_id', String(boardId));
  if (timeframe && timeframe !== 'all') params.set('timeframe', timeframe);
  if (targetWs) params.set('workspace_id', String(targetWs));

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${targetWs}/reports/members/${userId}${query}`);
}

export async function getCompanyMembers(workspaceId, { page = 1, limit = 20, search = '', filterWorkspaceId = 'all' } = {}) {
  const params = new URLSearchParams();
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));
  if (search) params.set('search', search);
  if (filterWorkspaceId && filterWorkspaceId !== 'all') params.set('workspace_id', String(filterWorkspaceId));
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/company-members${query}`);
}

export async function updateCompanyMemberRole(workspaceId, userId, payload) {
  const body = typeof payload === 'object' && payload !== null && 'role_id' in payload
    ? payload
    : { role_id: payload };
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
}

export async function assignCompanyMemberWorkspaces(workspaceId, userId, workspaceIds, roleId) {
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}/workspaces`, {
    method: 'POST',
    body: JSON.stringify({ workspace_ids: workspaceIds, role_id: roleId })
  });
}

export async function assignCompanyMemberBoards(workspaceId, userId, boardIds) {
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}/boards`, {
    method: 'POST',
    body: JSON.stringify({ board_ids: boardIds })
  });
}

export async function removeCompanyMember(workspaceId, userId) {
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}`, {
    method: 'DELETE'
  });
}

export async function updateCompanyMemberCredentials(workspaceId, userId, { email, password, must_change_password }) {
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}/credentials`, {
    method: 'PATCH',
    body: JSON.stringify({ email, password, must_change_password })
  });
}

export async function updateCompanyMemberTester(workspaceId, userId, isTester) {
  return apiFetch(`/api/workspaces/${workspaceId}/company-members/${userId}/tester`, {
    method: 'PATCH',
    body: JSON.stringify({ is_tester: Boolean(isTester) })
  });
}

export async function getWorkspaceIssues(workspaceId, {
  page = 1,
  limit = 20,
  boardId = null,
  search = '',
  listId = null,
  stage = 'all',
  assigneeId = null,
  assignerId = null,
  dueDate = 'all',
  sort = 'newest'
} = {}) {
  const params = new URLSearchParams();
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));
  if (boardId) params.set('board_id', String(boardId));
  if (search) params.set('search', search);
  if (listId) params.set('list_id', String(listId));
  if (stage && stage !== 'all') params.set('stage', stage);
  if (assigneeId && assigneeId !== 'all') params.set('assignee_id', String(assigneeId));
  if (assignerId && assignerId !== 'all') params.set('assigner_id', String(assignerId));
  if (dueDate && dueDate !== 'all') params.set('due_date', dueDate);
  if (sort) params.set('sort', sort);

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/issues${query}`);
}

export async function deactivateMember(workspaceId, userId) {
  return apiFetch(`/api/workspaces/${workspaceId}/members/${userId}/deactivate`, {
    method: 'POST'
  });
}

export async function reactivateMember(workspaceId, userId) {
  return apiFetch(`/api/workspaces/${workspaceId}/members/${userId}/reactivate`, {
    method: 'POST'
  });
}

export async function getWorkspaceDailyTracker(workspaceId, {
  date,
  mode = 'created',
  workspaceId: filterWsId,
  labelId,
  boardId,
  search,
  sort,
  page = 1,
  limit = 20
} = {}) {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (mode) params.set('mode', mode);
  if (filterWsId !== undefined && filterWsId !== null) params.set('workspace_id', String(filterWsId));
  if (labelId && labelId !== 'all') params.set('label_id', String(labelId));
  if (boardId && boardId !== 'all') params.set('board_id', String(boardId));
  if (search) params.set('search', search);
  if (sort) params.set('sort', sort);
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker${query}`);
}

export async function getWorkspaceDailyTrackerPeople(workspaceId, params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      sp.set(k, String(v));
    }
  });
  const query = sp.toString() ? `?${sp.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/people${query}`);
}

export async function getDailyTrackerPersonTimeline(workspaceId, userId, { date } = {}) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/people/${userId}/timeline${query}`);
}

export async function exportDailyTrackerPeopleCsv(workspaceId, params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      sp.set(k, String(v));
    }
  });
  const query = sp.toString() ? `?${sp.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/people/export${query}`);
}

export async function getTodayDailyUpdate(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-update/today`);
}

export async function submitDailyUpdate(workspaceId, payload) {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-update`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function editDailyUpdate(workspaceId, updateId, payload) {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-update/${updateId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export async function snoozeDailyTracker(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/snooze`, {
    method: 'POST',
    body: JSON.stringify({})
  });
}

export async function markOnLeaveToday(workspaceId, reason = 'On leave today') {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/leave-today`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  });
}

export async function submitDailyTrackerDelayReasons(workspaceId, items) {
  return apiFetch(`/api/workspaces/${workspaceId}/daily-tracker/delay-reasons`, {
    method: 'POST',
    body: JSON.stringify({ items })
  });
}

export async function reviewDailyUpdate(updateId, { action, note }) {
  return apiFetch(`/api/daily-updates/${updateId}/review`, {
    method: 'POST',
    body: JSON.stringify({ action, note })
  });
}

export async function answerDailyUpdateReview(reviewId, { answer_note, evidence_url }) {
  return apiFetch(`/api/daily-update-reviews/${reviewId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ answer_note, evidence_url })
  });
}

export async function getWorkspaceLeaveDays(workspaceId, { date } = {}) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/leave-days${query}`);
}

export async function createWorkspaceLeaveDay(workspaceId, { user_id, date, reason }) {
  return apiFetch(`/api/workspaces/${workspaceId}/leave-days`, {
    method: 'POST',
    body: JSON.stringify({ user_id, date, reason })
  });
}

export async function getWorkspacePendingCheckins(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/checkins/pending`);
}

export async function getWorkspaceAuditEvents(workspaceId, filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, String(v)));
      } else {
        params.set(key, String(value));
      }
    }
  }
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiFetch(`/api/workspaces/${workspaceId}/audit-events${query}`);
}

export async function getWorkspaceAuditEventDetail(workspaceId, eventId) {
  return apiFetch(`/api/workspaces/${workspaceId}/audit-events/${eventId}`);
}

export async function getWorkspaceAuditFacets(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/audit-events/facets`);
}

export async function verifyWorkspaceAuditIntegrity(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/audit-events/verify`, {
    method: 'POST'
  });
}

export function getWorkspaceAuditExportUrl(workspaceId, filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, String(v)));
      } else {
        params.set(key, String(value));
      }
    }
  }
  return `/api/workspaces/${workspaceId}/audit-events/export?${params.toString()}`;
}

export async function getWorkspaceMyTasks(workspaceId = 'all', params = {}) {
  const targetWs = workspaceId || 'all';
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '' && (k === 'workspaceId' || v !== 'all')) {
      query.set(k, String(v));
    }
  }
  const qStr = query.toString() ? `?${query.toString()}` : '';
  return apiFetch(`/api/workspaces/${targetWs}/my-tasks${qStr}`);
}

export async function getWorkspaceDashboard(workspaceId) {
  return apiFetch(`/api/workspaces/${workspaceId}/dashboard`);
}



