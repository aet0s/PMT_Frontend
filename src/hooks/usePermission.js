// client/src/hooks/usePermission.js
// Hook for component-level RBAC queries.

import { usePermissions } from '../context/PermissionContext';
import { useAuth } from './useAuth';
import { isOwnerRoleOrUser } from '../utils/permissionUtils';

export function usePermission(permissionKey, projectId = null) {
  const { hasPermission, loading, userRole, permissions } = usePermissions();
  const { user: authUser } = useAuth();

  const allowed = hasPermission(permissionKey, projectId);

  return {
    allowed,
    loading,
    userRole,
    permissions,
    isOwner: isOwnerRoleOrUser(userRole, authUser)
  };
}

export default usePermission;
