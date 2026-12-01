import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiFetch } from '../api/client';
import { useSocket } from './SocketProvider';
import { useAuth } from '../hooks/useAuth';
import { hasPermissionPure, isOwnerRoleOrUser } from '../utils/permissionUtils';

const PermissionContext = createContext({
  userRole: null,
  permissions: [],
  loading: false,
  hasPermission: () => false,
  refetchPermissions: () => {}
});

export function PermissionProvider({
  workspaceId,
  role = null,
  permissions: propPerms = null,
  children
}) {
  const { user: authUser } = useAuth();
  const resolvedRole = useMemo(
    () => (role ? (typeof role === 'string' ? { name: role } : role) : null),
    [role]
  );
  const [userRole, setUserRole] = useState(resolvedRole);
  const [permissions, setPermissions] = useState(propPerms || []);
  const [loading, setLoading] = useState(!resolvedRole && !propPerms && !!workspaceId);

  let socket = null;
  try {
    const socketCtx = useSocket();
    socket = socketCtx?.socket;
  } catch (e) {
    // Graceful fallback when rendered without SocketProvider (e.g. tests)
  }

  const fetchPermissions = useCallback(async () => {
    if (propPerms !== null && propPerms !== undefined) {
      setLoading(false);
      return;
    }

    if (!workspaceId) {
      if (!resolvedRole && !propPerms) {
        setUserRole(null);
        setPermissions([]);
      }
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await apiFetch(`/api/workspaces/${workspaceId}/my-permissions`);
      setUserRole(data.role || resolvedRole || null);
      setPermissions(data.permissions || []);
    } catch (err) {
      console.error('Failed to fetch user permissions:', err);
      // Preserve any known role/permissions rather than downgrading to null on transient errors
      setUserRole((prev) => resolvedRole || prev || null);
      setPermissions((prev) => (Array.isArray(prev) && prev.length > 0 ? prev : []));
    } finally {
      setLoading(false);
    }
  }, [workspaceId, resolvedRole, propPerms]);

  useEffect(() => {
    if (resolvedRole) {
      setUserRole(resolvedRole);
    }
  }, [resolvedRole]);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  useEffect(() => {
    if (!socket || !workspaceId) return;

    const handleUpdate = () => {
      fetchPermissions();
    };

    socket.on('user:permissions_updated', handleUpdate);
    socket.on('workspace:role_updated', handleUpdate);
    socket.on('workspace:member_updated', handleUpdate);

    return () => {
      socket.off('user:permissions_updated', handleUpdate);
      socket.off('workspace:role_updated', handleUpdate);
      socket.off('workspace:member_updated', handleUpdate);
    };
  }, [socket, workspaceId, fetchPermissions]);

  const effectiveRole = useMemo(() => {
    if (userRole) return userRole;
    if (isOwnerRoleOrUser(null, authUser)) {
      return { name: 'Owner', rank: 100, is_owner: true };
    }
    return null;
  }, [userRole, authUser]);

  const hasPermission = useCallback(
    (permissionKey, projectId = null) => {
      return hasPermissionPure(effectiveRole, permissions, permissionKey, projectId, authUser);
    },
    [effectiveRole, permissions, authUser]
  );

  return (
    <PermissionContext.Provider
      value={{
        userRole: effectiveRole,
        permissions,
        loading,
        hasPermission,
        refetchPermissions: fetchPermissions
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionContext);
}
