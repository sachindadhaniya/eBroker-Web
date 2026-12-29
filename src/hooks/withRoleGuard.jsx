import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useHasRehydrated } from "@/hooks/useHasRehydrated";
import { canAccessRole } from "@/utils/rbac";

const EMPTY_ROLES = [];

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
    const hasRehydrated = useHasRehydrated();
    const { jwtToken, data: userData, role: activeRole, activeTenant } = useSelector(
      (state) => state.User || state.Auth || {}
    );
    const toastShownRef = useRef(false);

    const hasPermission = useMemo(() => {
      if (!jwtToken) return false;
      return canAccessRole(userData, allowedRoles, activeRole, activeTenant);
    }, [jwtToken, userData, activeRole, activeTenant, allowedRoles]);

    useEffect(() => {
      if (!router.isReady || !hasRehydrated) return;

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
    }, [jwtToken, hasPermission, hasRehydrated, router, redirectTo]);

    // Never render protected content while rehydrating, unauthenticated, or unauthorized
    if (!hasRehydrated || !jwtToken || !hasPermission) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}
