import axios from "axios";
import { store, getPersistor } from "@/redux/store";
import { logout } from "@/redux/slices/authSlice";
import Swal from "sweetalert2";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

const url = process.env.NEXT_PUBLIC_API_URL;
const subUrl = process.env.NEXT_PUBLIC_END_POINT;
const api = axios.create({
  baseURL: `${url}${subUrl}`,
});

const getStoredToken = async () => {
  const state = store.getState();
  return state?.User?.jwtToken;
};

const getStoredLocaleCode = async () => {
  const state = store.getState();
  // 1. Authoritative active language from Redux (updated synchronously on switch)
  const activeCode = state?.LanguageSettings?.active_language;
  if (activeCode && typeof activeCode === "string" && activeCode.trim()) {
    return activeCode.trim().toLowerCase();
  }

  // 2. Currently loaded language code from Redux
  const currentCode = state?.LanguageSettings?.current_language?.code;
  if (currentCode && typeof currentCode === "string" && currentCode.trim()) {
    return currentCode.trim().toLowerCase();
  }

  // 3. Persisted cookie fallback (client-side only, SSR-safe)
  if (typeof window !== "undefined") {
    const cookieLang = Cookies.get("language_code");
    if (cookieLang && typeof cookieLang === "string") {
      const sanitized = cookieLang.trim().toLowerCase();
      if (/^[a-z]{2}(-[a-z]{2})?$/.test(sanitized)) {
        return sanitized;
      }
    }
  }

  // 4. Default language from settings or 'en'
  const defaultCode = state?.LanguageSettings?.default_language;
  if (defaultCode && typeof defaultCode === "string" && defaultCode.trim()) {
    return defaultCode.trim().toLowerCase();
  }

  return "en";
};

const getStoredLocaleFile = async () => {
  const state = store.getState();
  return state?.LanguageSettings?.current_language?.file;
};

const getUserActiveRole = async () => {
  const state = store.getState();
  const raw = state?.User?.role;
  if (!raw || typeof raw !== "string") return "user";
  const trimmed = raw.trim().toLowerCase();
  const valid = ["user", "agent", "builder", "builder_team", "agency", "owner"];
  if (valid.includes(trimmed)) return trimmed;
  if (trimmed === "developer") return "builder";
  if (trimmed === "builder_staff" || trimmed === "builder_sales_agent") return "builder_team";
  if (trimmed === "agency_agent") return "agent";
  if (trimmed === "agency_admin") return "agency";
  return "user";
};

const getActiveCountryId = async () => {
  const state = store.getState();
  return state?.CountrySettings?.active_country?.id;
};

api.interceptors.request.use(
  async (config) => {
    try {
      const authToken = await getStoredToken();
      const localeCode = await getStoredLocaleCode();
      const activeRole = await getUserActiveRole();
      const activeCountryId = await getActiveCountryId();

      if (authToken) {
        config.headers.Authorization = `Bearer ${authToken}`;
        config.headers["X-Active-Role"] = activeRole;
      } else {
        // If unauthenticated guest, active role is always 'user'
        config.headers["X-Active-Role"] = "user";
      }
      // Attach Content-Language header only if caller has not explicitly supplied one
      if (config.headers["Content-Language"] === undefined && localeCode) {
        config.headers["Content-Language"] = localeCode;
      }
      // A caller-supplied X-Country-Id wins (e.g. a listing form's "list in" country, or explicitly null/empty for global/unscoped endpoints like user profile) — only default to the session's active country when undefined.
      if (activeCountryId && config.headers["X-Country-Id"] === undefined) {
        config.headers["X-Country-Id"] = activeCountryId;
      }
      if (
        config.headers["X-Country-Id"] === "" ||
        config.headers["X-Country-Id"] === null ||
        config.headers["X-Country-Id"] === false ||
        config.headers["X-Country-Id"] === "null" ||
        config.headers["X-Country-Id"] === "undefined"
      ) {
        delete config.headers["X-Country-Id"];
      }
      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      } else if (
        config.data !== undefined &&
        config.data !== null &&
        typeof config.data === "object" &&
        !config.headers["Content-Type"]
      ) {
        config.headers["Content-Type"] = "application/json";
      }

      return config;
    } catch (error) {
      console.error("Error in token retrival", error);
      return Promise.reject(error);
    }
  },
  (error) => {
    console.error("Error in inceptor", error);
    return Promise.reject(error);
  },
);

let isHandlingAuthError = false;

const clearAuthCookie = async () => {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/auth/clear-token/", {
      method: "POST",
      credentials: "include",
      keepalive: true,
    });
  } catch {
    // Best-effort clear; do not block logout redirect
  }
};

const forceLogoutAndRedirect = async () => {
  store.dispatch(logout());
  await Promise.allSettled([
    getPersistor().flush().catch(() => {}),
    clearAuthCookie(),
  ]);
  if (typeof window !== "undefined" && window.location.pathname !== "/") {
    window.location.href = "/";
  }
  isHandlingAuthError = false;
};

api.interceptors.response.use(
  (response) => {
    try {
      return response;
    } catch (error) {
      console.error("Error while fetching data", error);
      return Promise.reject(error);
    }
  },
  async (error) => {
    console.error("Error while fetching data", error);
    const hadAuthHeader = Boolean(
      error?.config?.headers?.Authorization || error?.config?.headers?.authorization
    );
    if (error?.response?.status === 401 && hadAuthHeader && !isHandlingAuthError) {
      isHandlingAuthError = true;

      if (error?.response?.data?.key === "accountDeactivated") {
        const fileName = (await getStoredLocaleFile()) || {};
        Swal.fire({
          title: fileName["opps"] || "Oops",
          text: fileName["accountDeactivatedByAdmin"] || error?.response?.data?.message,
          icon: "warning",
          showCancelButton: false,
          customClass: {
            confirmButton: "Swal-confirm-buttons",
            cancelButton: "Swal-cancel-buttons",
          },
          confirmButtonText: fileName["ok"] || "OK",
        }).then(async () => {
          // Always force logout whether the user confirms or dismisses the modal
          await forceLogoutAndRedirect();
        }).catch(async () => {
          await forceLogoutAndRedirect();
        });
      } else {
        console.error("Unauthorized access - Logging out user");
        await forceLogoutAndRedirect();
      }
    } else if (error?.response?.status === 403) {
      const deniedMessage =
        error?.response?.data?.message ||
        "Access denied. You do not have permission to perform this action.";
      if (typeof window !== "undefined") {
        toast.error(deniedMessage, { id: "rbac-forbidden" });
      }
    }

    if (!error?.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;
    const responseData = error.response.data;
    const normalized = new Error(
      (typeof responseData === "object" && responseData?.message) ||
        (typeof responseData === "string" ? responseData : "") ||
        error?.message ||
        "Request failed"
    );
    normalized.status = status;
    normalized.data = responseData;
    normalized.response = error.response;
    if (responseData && typeof responseData === "object" && !Array.isArray(responseData)) {
      for (const [k, v] of Object.entries(responseData)) {
        if (k !== "message" && k !== "status" && k !== "data" && k !== "response") {
          normalized[k] = v;
        }
      }
    }
    return Promise.reject(normalized);
  },
);

export default api;
