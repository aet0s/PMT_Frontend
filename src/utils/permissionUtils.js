// client/src/utils/permissionUtils.js
// Pure, deterministic RBAC permission evaluator backed by canonical permissions.json

import permissionsData from '../rbac/permissions.json' with { type: 'json' };

const aliases = permissionsData?.aliases || {};

// Precompute reverse alias map
const reverseAliases = {};
for (const [oldKey, newKey] of Object.entries(aliases)) {
  if (!reverseAliases[newKey]) reverseAliases[newKey] = [];
  reverseAliases[newKey].push(oldKey);
}

const OWNER_ROLE_NAMES = new Set(['super admin', 'owner', 'company owner']);

/**
 * Returns true if the given role object/string or authenticated user represents
 * a workspace/company Owner or Super Admin who holds unrestricted access.
 */
export function isOwnerRoleOrUser(userRole, authUser = null) {
  const roleName = (typeof userRole === 'string' ? userRole : userRole?.name)?.toLowerCase().trim();
  if (roleName && OWNER_ROLE_NAMES.has(roleName)) return true;
  if (userRole && typeof userRole === 'object') {
    if (Number(userRole.rank) >= 100) return true;
    if (userRole.is_owner || userRole.is_company_owner) return true;
  }

  if (authUser && typeof authUser === 'object') {
    if (authUser.is_company_owner || authUser.is_owner) return true;
    const authRole = String(authUser.role || '').toLowerCase().trim();
    if (authRole && OWNER_ROLE_NAMES.has(authRole)) return true;
  }

  return false;
}

/**
 * Pure evaluation of whether a user role and permissions set holds a requested permission key.
 * 
 * @param {string|object|null} userRole - The user's role string or role object
 * @param {string[]} userPermissions - List of active permission keys
 * @param {string} permissionKey - The permission key to evaluate
 * @param {number|string|null} [projectId] - Optional project / board ID for scoped evaluation
 * @param {object|null} [authUser] - Optional authenticated user object for company-owner fallback
 * @returns {boolean}
 */
export function hasPermissionPure(userRole, userPermissions = [], permissionKey, projectId = null, authUser = null) {
  if (!permissionKey) return false;

  // Super Admin / Owner has all permissions
  if (isOwnerRoleOrUser(userRole, authUser)) return true;


  const perms = Array.isArray(userPermissions) ? userPermissions : [];

  // 1. Direct key match
  if (perms.includes(permissionKey)) return true;

  // 2. Canonical forward alias
  if (aliases[permissionKey] && perms.includes(aliases[permissionKey])) {
    return true;
  }

  // 3. Reverse alias
  if (reverseAliases[permissionKey]) {
    for (const oldKey of reverseAliases[permissionKey]) {
      if (perms.includes(oldKey)) return true;
    }
  }

  return false;
}

export default hasPermissionPure;
