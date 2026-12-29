"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { getWorkspaceContextApi, switchWorkspaceApi } from "@/api/apiRoutes";
import {
  setRole,
  setActiveTenant,
  clearActiveTenant,
  setPermissions,
  setCapabilities,
} from "@/redux/slices/authSlice";
import { getLockedExclusiveRole } from "@/utils/roleExclusivity";
import { isSuperAdmin as checkIsSuperAdmin } from "@/utils/rbac";
import { useTranslation } from "../context/TranslationContext";
import toast from "react-hot-toast";
import { 
  BiBriefcase, 
  BiBuildingHouse, 
  BiCheck, 
  BiHomeAlt, 
  BiShoppingBag, 
  BiTransfer 
} from "react-icons/bi";
import { IoCaretDownSharp } from "react-icons/io5";

const ROLE_CONFIG = {
  BUYER: {
    label: "Buyer Mode",
    description: "Browse & buy properties",
    icon: BiShoppingBag,
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
    badgeClass: "bg-emerald-600",
    landingRoute: "/",
  },
  OWNER: {
    label: "Owner Dashboard",
    description: "Manage your direct listings & leads",
    icon: BiHomeAlt,
    colorClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
    badgeClass: "bg-blue-600",
    landingRoute: "/owner/dashboard",
  },
  AGENT: {
    label: "Agent CRM",
    description: "Client leads, commission & marketing",
    icon: BiBriefcase,
    colorClass: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
    badgeClass: "bg-purple-600",
    landingRoute: "/agent/dashboard",
  },
  BUILDER_ADMIN: {
    label: "Builder Portal",
    description: "Projects, unit inventory & booking matrix",
    icon: BiBuildingHouse,
    colorClass: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    badgeClass: "bg-amber-600",
    landingRoute: "/builder/dashboard",
  },
  BUILDER: {
    label: "Builder Portal",
    description: "Projects, unit inventory & booking matrix",
    icon: BiBuildingHouse,
    colorClass: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    badgeClass: "bg-amber-600",
    landingRoute: "/builder/dashboard",
  },
  BUILDER_TEAM: {
    label: "Builder Team",
    description: "Site sales, gate passes & assigned leads",
    icon: BiBuildingHouse,
    colorClass: "bg-teal-50 text-teal-800 border-teal-300 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800",
    badgeClass: "bg-teal-600",
    landingRoute: "/builder-team/dashboard",
  },
  AGENCY: {
    label: "Agency Portal",
    description: "Pooled quotas, branches & team roster",
    icon: BiBriefcase,
    colorClass: "bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
    badgeClass: "bg-indigo-600",
    landingRoute: "/agency/dashboard",
  },
  AGENCY_ADMIN: {
    label: "Agency Portal",
    description: "Pooled quotas, branches & team roster",
    icon: BiBriefcase,
    colorClass: "bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
    badgeClass: "bg-indigo-600",
    landingRoute: "/agency/dashboard",
  },
};

export default function WorkspaceRoleSwitcher({ isMobile = false }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const t = useTranslation();
  const { lang } = router?.query;
  const currentLang = typeof lang === "string" ? lang : "en";

  const userData = useSelector((state) => state.User?.data);
  const jwtToken = useSelector((state) => state.User?.jwtToken);
  const activeRoleFromRedux = useSelector((state) => state.User?.role);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [contextData, setContextData] = useState(null);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch workspace context when user is logged in
  useEffect(() => {
    let isMounted = true;
    if (!jwtToken) return;

    getWorkspaceContextApi()
      .then((res) => {
        if (!isMounted) return;
        if (res && res.data) {
          setContextData(res.data);
          if (res.data.active_role) {
            dispatch(setRole({ data: res.data.active_role.toLowerCase() }));
          }
          if (res.data.active_tenant) {
            dispatch(setActiveTenant(res.data.active_tenant));
          } else if (
            ["BUYER", "OWNER"].includes(String(res.data.active_role || "").toUpperCase())
          ) {
            dispatch(clearActiveTenant());
          }
          if (res.data.permissions && typeof res.data.permissions === "object") {
            dispatch(setPermissions(res.data.permissions));
          }
          if (res.data.capabilities && typeof res.data.capabilities === "object") {
            dispatch(setCapabilities(res.data.capabilities));
          }
        }
      })
      .catch((err) => {
        // Fallback or ignore if unauthenticated
      });

    return () => {
      isMounted = false;
    };
  }, [jwtToken, dispatch]);

  if (!userData || !jwtToken) {
    return null; // Only show for logged in personas
  }

  // Super Admin has universal cross-role access to all workspaces
  const isSuperAdmin = checkIsSuperAdmin(userData);

  // Single-role exclusivity: always allow BUYER + at most ONE exclusive workspace (Super Admin gets all)
  const lockedRole = getLockedExclusiveRole(userData);
  const fallbackRoles = isSuperAdmin
    ? ["BUYER", "OWNER", "AGENT", "AGENCY", "BUILDER", "BUILDER_TEAM"]
    : ["BUYER"];
  if (!isSuperAdmin) {
    if (!lockedRole || lockedRole === "owner") {
      fallbackRoles.push("OWNER");
    } else if (lockedRole === "agent") {
      fallbackRoles.push("AGENT");
    } else if (lockedRole === "agency") {
      fallbackRoles.push("AGENCY");
    } else if (lockedRole === "builder") {
      fallbackRoles.push("BUILDER");
    } else if (lockedRole === "builder_team") {
      fallbackRoles.push("BUILDER_TEAM");
    }
  }

  const rawRoles = Array.isArray(contextData?.available_roles)
    ? contextData.available_roles
    : fallbackRoles;
  const availableRoles = [];
  const seen = new Set();
  rawRoles.forEach((role) => {
    const upper = String(role || "").toUpperCase();
    const canonical =
      upper === "BUILDER_ADMIN"
        ? "BUILDER"
        : upper === "AGENCY_ADMIN"
          ? "AGENCY"
          : upper;
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      availableRoles.push(canonical);
    }
  });

  const currentRoleKey = (
    contextData?.active_role ||
    activeRoleFromRedux ||
    "BUYER"
  ).toUpperCase();

  const currentConfig = ROLE_CONFIG[currentRoleKey] || ROLE_CONFIG.BUYER;
  const CurrentIcon = currentConfig.icon;
  const crmAllowedRoles = new Set([
    "AGENT",
    "BUILDER",
    "BUILDER_TEAM",
    "BUILDER_ADMIN",
    "AGENCY",
    "AGENCY_ADMIN",
    "DEVELOPER",
    "ADMIN",
  ]);
  const canAccessCrm =
    availableRoles.some((r) => crmAllowedRoles.has(r)) ||
    crmAllowedRoles.has(currentRoleKey);

  const handleRoleSwitch = async (targetRole) => {
    if (targetRole === currentRoleKey) {
      setIsOpen(false);
      return;
    }

    setLoading(true);
    try {
      const res = await switchWorkspaceApi({ target_role: targetRole });
      if (res && (res.error === false || res.status === 200 || res.data)) {
        toast.success(`Switched to ${ROLE_CONFIG[targetRole]?.label || targetRole}`);
        dispatch(setRole({ data: targetRole.toLowerCase() }));
        if (res.data?.tenant) {
          dispatch(setActiveTenant(res.data.tenant));
        } else if (targetRole === "BUYER" || targetRole === "OWNER") {
          dispatch(clearActiveTenant());
        }

        // Update local context
        setContextData((prev) => ({
          ...prev,
          active_role: targetRole,
          active_tenant: res.data?.tenant || (targetRole === "BUYER" || targetRole === "OWNER" ? null : prev?.active_tenant),
        }));

        setIsOpen(false);

        // Redirect to target persona dashboard / landing page
        const targetRoute = ROLE_CONFIG[targetRole]?.landingRoute || "/";
        const redirectUrl = currentLang ? `${targetRoute}?lang=${currentLang}` : targetRoute;
        router.push(redirectUrl);
      } else {
        toast.error(res?.message || "Failed to switch workspace");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not switch workspace");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative ${isMobile ? "w-full my-2" : "inline-block"}`} ref={dropdownRef}>
      {/* Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-xs transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          currentConfig.colorClass
        } hover:shadow-sm ${isMobile ? "w-full justify-between" : ""}`}
        title="Click to switch workspace role"
      >
        <span className="flex items-center gap-1.5">
          <CurrentIcon className="w-4 h-4" />
          <span className="truncate max-w-[120px] md:max-w-none">{currentConfig.label}</span>
        </span>
        <IoCaretDownSharp
          className={`w-3 h-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute ${
            isMobile ? "start-0 end-0 top-full" : "end-0 top-full mt-2"
          } z-50 w-72 rounded-2xl bg-popover text-popover-foreground shadow-card border border-border py-2 animate-in fade-in zoom-in-95 duration-150`}
        >
          {/* Header */}
          <div className="px-3.5 py-2 border-b border-border flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Select Workspace
            </span>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <BiTransfer className="w-3.5 h-3.5" /> 1 Account • 1 Role
            </span>
          </div>

          {/* Options */}
          <div className="py-1 max-h-80 overflow-y-auto">
            {availableRoles.map((roleKey) => {
              const config = ROLE_CONFIG[roleKey] || {
                label: roleKey,
                description: "Role workspace",
                icon: BiBriefcase,
                colorClass: "bg-muted text-foreground",
              };
              const RoleIcon = config.icon;
              const isSelected = roleKey === currentRoleKey;

              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => handleRoleSwitch(roleKey)}
                  className={`w-full text-start px-3.5 py-2.5 flex items-start gap-3 hover:bg-muted/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected ? "bg-success/10" : ""
                  }`}
                >
                  <div
                    className={`mt-0.5 p-1.5 rounded-xl border flex-shrink-0 ${
                      isSelected
                        ? "bg-success text-success-foreground border-success"
                        : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    <RoleIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold truncate ${
                          isSelected ? "text-success" : "text-foreground"
                        }`}
                      >
                        {config.label}
                      </span>
                      {isSelected && (
                        <BiCheck className="w-4 h-4 text-success flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {config.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Context Footer — only visible to CRM-authorized roles */}
          {canAccessCrm && (
            <div className="px-3.5 py-2 bg-muted/40 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Enterprise Multi-Role CRM</span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push('/developer/crm');
                }}
                className="text-primary hover:text-primary/80 font-bold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Open CRM Board →
              </button>
            </div>
          )}
          {contextData?.active_tenant && (
            <div className="px-3.5 py-1.5 bg-muted/40 border-t border-border text-[10px] text-muted-foreground">
              Tenant: <span className="font-semibold text-foreground">{contextData.active_tenant.name}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
