import { useEffect } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";

/**
 * Higher Order Component (HOC) for role-based and tenant-aware route protection.
 *
 * @param {React.ComponentType} WrappedComponent - The component to protect.
 * @param {Array<string>} allowedRoles - Array of permitted roles (e.g., ['owner', 'agent', 'agency', 'builder', 'admin']).
 * @param {string} redirectTo - Fallback path if unauthorized (default: '/login').
 */
export default function withRoleGuard(WrappedComponent, allowedRoles = [], redirectTo = "/login") {
  return function ProtectedRoute(props) {
    const router = useRouter();
    const { jwtToken, data: userData, role: activeRole, activeTenant } = useSelector(
      (state) => state.User || state.Auth || {}
    );

    useEffect(() => {
      // 1. Not logged in -> Redirect to login
      if (!jwtToken) {
        router.replace(redirectTo);
        return;
      }

      // 2. Check Role Authorization if roles are specified
      if (allowedRoles.length > 0) {
        const userRoles = [];
        
        // Check active role
        if (activeRole) userRoles.push(activeRole.toLowerCase());

        // Check user attributes from API
        if (userData?.is_agent) userRoles.push("agent");
        if (userData?.is_builder) userRoles.push("builder");
        if (activeTenant?.type) userRoles.push(activeTenant.type.toLowerCase());

        const hasPermission = allowedRoles.some((role) =>
          userRoles.includes(role.toLowerCase())
        );

        if (!hasPermission) {
          router.replace("/unauthorized");
        }
      }
    }, [jwtToken, activeRole, activeTenant, userData, router]);

    // Show nothing while resolving client-side redirect
    if (!jwtToken) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}
