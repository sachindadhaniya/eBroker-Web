import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

const EMPTY_ROLES = [];

function resolveUserRoles(userData, activeRole, activeTenant) {
  const userRoles = new Set();

  if (activeRole && typeof activeRole === "string") {
    const normalized = activeRole.trim().toLowerCase();
    userRoles.add(normalized);
    if (normalized === "developer") userRoles.add("builder");
    if (normalized === "builder") userRoles.add("developer");
  }

  if (userData?.is_agent) userRoles.add("agent");
  if (userData?.is_builder) {
    userRoles.add("builder");
    userRoles.add("developer");
  }
  if (userData?.is_builder_team) userRoles.add("builder_team");
  if (userData?.is_owner || userData?.has_properties || (userData?.properties_count && userData.properties_count > 0)) {
    userRoles.add("owner");
  }
  if (userData?.is_agency || userData?.agency_id || activeTenant?.type?.toLowerCase() === "agency") {
    userRoles.add("agency");
  }
  if (activeTenant?.type) {
    const tenantType = activeTenant.type.trim().toLowerCase();
    userRoles.add(tenantType);
    if (tenantType === "developer") userRoles.add("builder");
    if (tenantType === "builder") userRoles.add("developer");
  }
  if (userData?.role && typeof userData.role === "string") {
    userRoles.add(userData.role.trim().toLowerCase());
  }
  if (!userData?.is_builder && !userData?.is_agent && !userData?.is_agency && !userData?.is_builder_team) {
    userRoles.add("buyer");
    userRoles.add("user");
  }

  return userRoles;
}

/**
 * Higher Order Component (HOC) for role-based and tenant-aware route protection.
 *
 * @param {React.ComponentType} WrappedComponent - The component to protect.
 * @param {Array<string>} allowedRoles - Array of permitted roles (e.g., ['owner', 'agent', 'agency', 'builder', 'admin']).
 * @param {string} redirectTo - Fallback path if unauthorized (default: '/').
 */
export default function withRoleGuard(WrappedComponent, allowedRoles = EMPTY_ROLES, redirectTo = "/") {
  return function ProtectedRoute(props) {
    const router = useRouter();
    const { jwtToken, data: userData, role: activeRole, activeTenant } = useSelector(
      (state) => state.User || state.Auth || {}
    );
    const toastShownRef = useRef(false);

    const hasPermission = useMemo(() => {
      if (!jwtToken) return false;
      if (!allowedRoles || allowedRoles.length === 0) return true;
      const userRoles = resolveUserRoles(userData, activeRole, activeTenant);
      return allowedRoles.some((role) => userRoles.has(role.toLowerCase()));
    }, [jwtToken, userData, activeRole, activeTenant]);

    useEffect(() => {
      if (!router.isReady) return;

      if (!jwtToken) {
        if (!toastShownRef.current) {
          toast.error("Please login to access this workspace.");
          toastShownRef.current = true;
        }
        router.replace(redirectTo);
        return;
      }

      if (!hasPermission) {
        if (!toastShownRef.current) {
          toast.error("Access denied. You do not have permission to view this workspace.");
          toastShownRef.current = true;
        }
        router.replace(redirectTo);
        return;
      }

      toastShownRef.current = false;
    }, [jwtToken, hasPermission, router]);

    // Never render protected content while unauthenticated or unauthorized
    if (!jwtToken || !hasPermission) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}
