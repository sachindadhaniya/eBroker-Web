export const EXCLUSIVE_ROLE_LABELS = {
  owner: "Owner",
  agent: "Agent",
  agency: "Agency",
  builder: "Builder",
  builder_team: "Builder Team",
};

export function normalizeExclusiveRole(role) {
  if (!role || typeof role !== "string") return null;
  const r = role.trim().toLowerCase();
  if (["builder", "builder_admin", "developer"].includes(r)) return "builder";
  if (
    ["builder_team", "builder_staff", "builder_sales_agent", "builder_sales_manager"].includes(r)
  ) {
    return "builder_team";
  }
  if (["agency", "agency_admin", "agency_enterprise", "agency_principal", "principal"].includes(r)) {
    return "agency";
  }
  if (["agent", "agency_agent"].includes(r)) return "agent";
  if (r === "owner") return "owner";
  return null;
}

export function getLockedExclusiveRole(userData) {
  if (!userData) return null;

  // Super Admin has universal access and is never locked to a single role
  if (
    userData.is_super_admin ||
    userData.type === "admin" ||
    userData.type === 0 ||
    userData.type === "0" ||
    userData.role === "super_admin" ||
    userData.role === "Super Admin" ||
    userData.role === "ADMIN" ||
    userData.role === "SUPER_ADMIN"
  ) {
    return null;
  }

  const explicit = normalizeExclusiveRole(userData.locked_role);
  if (explicit) return explicit;

  if (
    userData.is_builder === true ||
    userData.is_builder === 1 ||
    userData.become_builder_status === "approved" ||
    userData.become_builder_status === "pending"
  ) {
    return "builder";
  }

  if (
    userData.is_agency === true ||
    userData.is_agency === 1 ||
    userData.become_agency_status === "approved" ||
    userData.become_agency_status === "pending"
  ) {
    return "agency";
  }

  if (userData.is_builder_team === true || userData.is_builder_team === 1) {
    return "builder_team";
  }

  if (
    userData.is_agent === true ||
    userData.is_agent === 1 ||
    userData.become_agent_status === "approved" ||
    userData.become_agent_status === "pending"
  ) {
    return "agent";
  }

  if (userData.is_owner_locked === true || userData.is_owner_locked === 1) {
    return "owner";
  }

  return null;
}

export function canAccessRoleProgram(userData, targetRole) {
  // Super Admin can access, add, edit, and delete across every role program
  if (
    userData?.is_super_admin ||
    userData?.type === "admin" ||
    userData?.type === 0 ||
    userData?.type === "0" ||
    userData?.role === "super_admin" ||
    userData?.role === "Super Admin" ||
    userData?.role === "ADMIN" ||
    userData?.role === "SUPER_ADMIN"
  ) {
    return true;
  }

  const normalizedTarget = normalizeExclusiveRole(targetRole);
  if (!normalizedTarget) return true;
  const locked = getLockedExclusiveRole(userData);
  return !locked || locked === normalizedTarget;
}

export function getRoleDisplayName(role) {
  const normalized = normalizeExclusiveRole(role);
  if (normalized && EXCLUSIVE_ROLE_LABELS[normalized]) {
    return EXCLUSIVE_ROLE_LABELS[normalized];
  }
  return "Buyer";
}
