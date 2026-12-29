/**
 * Centralized Role-Based Access Control (RBAC) helpers for eBroker-Web.
 * Pure JS (ESM-compatible, zero path-alias imports) so both Next.js and Node test scripts can import it.
 */

export function isSuperAdmin(userData) {
  if (!userData || typeof userData !== "object") return false;
  if (userData.is_super_admin === true || userData.is_super_admin === 1) return true;
  const type = typeof userData.type === "string" ? userData.type.trim().toLowerCase() : userData.type;
  if (type === 0 || type === "0" || type === "superadmin" || type === "super_admin") return true;
  const role = typeof userData.role === "string" ? userData.role.trim().toLowerCase() : "";
  return role === "super_admin" || role === "superadmin" || role === "super admin";
}

export function resolveUserRoles(userData, activeRole = null, activeTenant = null) {
  const userRoles = new Set();

  if (isSuperAdmin(userData)) {
    userRoles.add("admin");
    userRoles.add("super_admin");
  }

  if (activeRole && typeof activeRole === "string") {
    const normalized = activeRole.trim().toLowerCase();
    userRoles.add(normalized);
    if (normalized === "developer") userRoles.add("builder");
    if (normalized === "builder") userRoles.add("developer");
  }

  if (userData?.is_agent === true || userData?.is_agent === 1) userRoles.add("agent");
  if (userData?.is_builder === true || userData?.is_builder === 1) {
    userRoles.add("builder");
    userRoles.add("developer");
  }
  if (userData?.is_builder_team === true || userData?.is_builder_team === 1) {
    userRoles.add("builder_team");
  }
  if (
    userData?.is_owner === true ||
    userData?.is_owner === 1 ||
    userData?.is_owner_locked === true ||
    userData?.is_owner_locked === 1
  ) {
    userRoles.add("owner");
  }

  // Only grant "agency" for an explicit agency principal flag/approval — NOT from agency_id alone
  // (an agency member/agent can carry agency_id without being the agency principal).
  if (
    userData?.is_agency === true ||
    userData?.is_agency === 1 ||
    userData?.become_agency_status === "approved"
  ) {
    userRoles.add("agency");
  }

  if (activeTenant?.type && typeof activeTenant.type === "string") {
    const tenantType = activeTenant.type.trim().toLowerCase();
    const tenantRole =
      typeof activeTenant.role === "string" ? activeTenant.role.trim().toLowerCase() : "";
    if (tenantType === "agency") {
      if (
        !tenantRole ||
        ["agency", "agency_admin", "agency_principal", "principal", "admin", "owner"].includes(
          tenantRole
        )
      ) {
        userRoles.add("agency");
      } else {
        userRoles.add("agent");
      }
    } else {
      userRoles.add(tenantType);
      if (tenantType === "developer") userRoles.add("builder");
      if (tenantType === "builder") userRoles.add("developer");
    }
  }

  if (userData?.role && typeof userData.role === "string") {
    userRoles.add(userData.role.trim().toLowerCase());
  }

  if (
    !userData?.is_builder &&
    !userData?.is_agent &&
    !userData?.is_agency &&
    !userData?.is_builder_team
  ) {
    userRoles.add("buyer");
    userRoles.add("user");
  }

  return userRoles;
}

export function canAccessRole(userData, allowedRoles, activeRole = null, activeTenant = null) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true;
  if (isSuperAdmin(userData)) return true;
  const userRoles = resolveUserRoles(userData, activeRole, activeTenant);
  return allowedRoles.some(
    (role) => typeof role === "string" && userRoles.has(role.trim().toLowerCase())
  );
}

/**
 * Checks whether the user holds a granular module/action permission.
 * Supports `{ [module]: { [action]: boolean } }`, `{ [module]: string[] }`, and `{ "module.action": boolean }`.
 * Fail-closed: returns false when permissions are missing or falsy.
 */
const isTruthyPermission = (value) => value === true || value === 1 || value === "1";

export function hasPermission(userData, module, action = "read", permissions = null) {
  if (isSuperAdmin(userData)) return true;
  const perms = permissions ?? userData?.permissions;
  if (!perms || typeof perms !== "object" || !module) return false;
  const modKey = String(module).trim().toLowerCase();
  const actKey = String(action).trim().toLowerCase();

  if (isTruthyPermission(perms[`${modKey}.${actKey}`])) return true;
  const mod = perms[modKey] ?? perms[module];
  if (Array.isArray(mod)) {
    return mod.some((entry) => {
      const normalized = String(entry).trim().toLowerCase();
      return normalized === actKey || normalized === "*";
    });
  }
  if (mod && typeof mod === "object") {
    return (
      isTruthyPermission(mod[actKey]) ||
      isTruthyPermission(mod[action]) ||
      isTruthyPermission(mod["*"])
    );
  }
  return false;
}

/**
 * Fail-closed capability check. Only strict boolean `true` grants access.
 */
export function hasCapability(capabilities, key) {
  if (!capabilities || typeof capabilities !== "object" || !key) return false;
  return capabilities[key] === true;
}
