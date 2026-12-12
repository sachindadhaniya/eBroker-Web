const BADGE_COLOR_MAP = {
  emerald: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800",
  indigo: "text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-800",
  amber: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800",
  rose: "text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800",
  purple: "text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-800",
  sky: "text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:border-sky-800",
  slate: "text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700",
};

export function getBadgeColorClasses(badgeColor) {
  const key = String(badgeColor || "emerald").toLowerCase();
  return BADGE_COLOR_MAP[key] || BADGE_COLOR_MAP.emerald;
}

export function getHighlightStyleClasses(highlightStyle, { isDark = false, variant = "nav" } = {}) {
  const style = String(highlightStyle || "default").toLowerCase();
  if (style === "default") return "";

  if (variant === "dropdown_item") {
    switch (style) {
      case "cta_primary":
        return "primaryBg text-white hover:opacity-95 rounded-xl shadow-sm";
      case "cta_outline":
        return "border primaryBorderColor primaryColor hover:primaryBgLight rounded-xl";
      case "pill":
        return isDark
          ? "bg-slate-800/80 text-slate-100 rounded-full hover:bg-slate-800"
          : "bg-slate-100/90 dark:bg-slate-800/80 rounded-full hover:bg-slate-200/80 dark:hover:bg-slate-800";
      default:
        return "";
    }
  }

  if (variant === "mobile_item") {
    switch (style) {
      case "cta_primary":
        return "primaryBg text-white font-bold shadow-sm";
      case "cta_outline":
        return "border primaryBorderColor primaryColor bg-transparent font-semibold";
      case "pill":
        return "rounded-full bg-slate-100 dark:bg-slate-800/80 font-semibold";
      default:
        return "";
    }
  }

  // Desktop top-level nav
  switch (style) {
    case "cta_primary":
      return "primaryBg text-white hover:opacity-95 rounded-full shadow-sm font-semibold";
    case "cta_outline":
      return isDark
        ? "border border-emerald-400/70 text-emerald-300 hover:bg-emerald-500/20 rounded-full font-semibold"
        : "border primaryBorderColor primaryColor hover:primaryBgLight rounded-full font-semibold";
    case "pill":
      return isDark
        ? "bg-white/15 text-white hover:bg-white/25 rounded-full font-semibold"
        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-full font-semibold";
    default:
      return "";
  }
}

export function isMenuItemActive(item) {
  if (!item || typeof item !== "object") return false;
  if (item.is_active === false || item.is_active === 0 || item.is_active === "0") return false;
  if (item.enabled === false || item.enabled === 0 || item.enabled === "0") return false;
  return true;
}

export function isVisibleForAuth(item, isUserLoggedIn = false) {
  const roleVis = String(item?.role_visibility || "all").toLowerCase();
  if (roleVis === "guest") return !isUserLoggedIn;
  if (roleVis === "authenticated") return Boolean(isUserLoggedIn);
  return true;
}

export function isVisibleForPlatform(item, platform = "web") {
  const platVis = String(item?.platform_visibility || "both").toLowerCase();
  if (!platVis || platVis === "both") return true;
  return platVis === String(platform || "web").toLowerCase();
}

export function isMenuItemVisible(item, { isUserLoggedIn = false, platform = "web" } = {}) {
  return (
    isMenuItemActive(item) &&
    isVisibleForAuth(item, isUserLoggedIn) &&
    isVisibleForPlatform(item, platform)
  );
}

function parseMenuPayload(raw) {
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return Array.isArray(raw) && raw.length > 0 ? raw : null;
}

function resolveProjectFilterFlags(id) {
  if (id === "featured_projects") return { flags: { promoted: 1 } };
  if (id === "most_viewed_projects") return { flags: { most_views: 1 } };
  if (id === "most_favourite_projects") return { flags: { most_liked: 1 } };
  return undefined;
}

export function normalizeSubmenuItem(sub, idx = 0) {
  const id = sub?.id || null;
  const parsedSort = Number(sub?.sort_order);
  return {
    id,
    name: id || sub?.name || sub?.title || "",
    title: sub?.title || "",
    route: sub?.route || "#",
    icon: sub?.icon || null,
    description: sub?.description || null,
    badge: sub?.badge || null,
    badge_color: sub?.badge_color || null,
    highlight_style: sub?.highlight_style || "default",
    role_visibility: sub?.role_visibility || "all",
    platform_visibility: sub?.platform_visibility || "both",
    column_index: Math.max(1, Math.min(4, Number(sub?.column_index) || 1)),
    row_group: sub?.row_group || null,
    is_active: isMenuItemActive(sub),
    sort_order: Number.isFinite(parsedSort) && parsedSort > 0 ? parsedSort : idx + 1,
    open_new_tab: Boolean(sub?.open_new_tab),
    filters: sub?.filters || resolveProjectFilterFlags(id),
  };
}

export const DIRECT_PREBUILT_SLUGS = new Set([
  "about-us",
  "advertise-with-us",
  "agencies",
  "ai-fintech-hub",
  "articles",
  "bank-auctions",
  "become-agency",
  "become-agent",
  "become-builder",
  "calculators",
  "compare-properties",
  "contact-us",
  "developers",
  "faqs",
  "global-proptech-lab",
  "group-buy",
  "home-services",
  "jantri-rates",
  "land-legal",
  "localities",
  "marketplace",
  "my-booked-home",
  "nri-corner",
  "partners",
  "post-property",
  "privacy-policy",
  "projects",
  "properties",
  "properties-on-map",
  "property-intelligence",
  "redevelopment-jv",
  "rent-agreement",
  "rera-verify",
  "search",
  "societies",
  "subscription-plan",
  "tax-tds",
  "terms-and-conditions",
]);

export function resolveCustomPageRoute(pageOrSlug) {
  const slug = String(
    typeof pageOrSlug === "string" ? pageOrSlug : pageOrSlug?.slug_id || ""
  )
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (!slug) return "/more-pages";
  const normalized = slug.toLowerCase();
  if (DIRECT_PREBUILT_SLUGS.has(normalized)) {
    return `/${normalized}`;
  }
  return `/more-pages/${slug}`;
}

export function normalizeHeaderMenuItems(
  rawMenu,
  { isUserLoggedIn = false, platform = "web", customPages = [] } = {}
) {
  const parsed = parseMenuPayload(rawMenu);
  if (!parsed) return null;

  return parsed
    .filter((item) => isMenuItemVisible(item, { isUserLoggedIn, platform }))
    .map((item, idx) => {
      const parsedSort = Number(item?.sort_order);
      const base = {
        ...item,
        id: item.id || item.name || `menu_${idx + 1}`,
        name: item.name || item.id || item.title,
        title: item.title || "",
        route: item.type === "dropdown" ? "#" : item.route || "#",
        type: item.type === "dropdown" ? "dropdown" : "link",
        icon: item.icon || null,
        description: item.description || null,
        badge: item.badge || null,
        badge_color: item.badge_color || null,
        highlight_style: item.highlight_style || "default",
        role_visibility: item.role_visibility || "all",
        platform_visibility: item.platform_visibility || "both",
        is_active: true,
        sort_order: Number.isFinite(parsedSort) && parsedSort > 0 ? parsedSort : idx + 1,
        is_system: Boolean(item.is_system),
        open_new_tab: Boolean(item.open_new_tab),
        columns: Math.max(1, Math.min(4, Number(item.columns) || 1)),
      };

      if (base.type === "dropdown") {
        const rawChildren = Array.isArray(item.children)
          ? item.children
          : Array.isArray(item.links)
          ? item.links
          : [];

        let links = rawChildren
          .filter((sub) => isMenuItemVisible(sub, { isUserLoggedIn, platform }))
          .map((sub, subIdx) => normalizeSubmenuItem(sub, subIdx))
          .sort((a, b) => a.sort_order - b.sort_order);

        if ((base.id === "pages" || base.id === "more") && Array.isArray(customPages) && customPages.length > 0) {
          const existingRoutes = new Set(links.map((l) => l.route).filter(Boolean));
          const customPageLinks = customPages
            .map((page, pIdx) => ({
              id: page?.slug_id ? `custom_${page.slug_id}` : null,
              name: page?.translated_title || page?.title,
              title: page?.translated_title || page?.title,
              route: resolveCustomPageRoute(page),
              icon: null,
              description: null,
              badge: null,
              badge_color: null,
              highlight_style: "default",
              role_visibility: "all",
              platform_visibility: "both",
              column_index: 1,
              row_group: base.id === "more" ? "Pages" : null,
              is_active: true,
              sort_order: links.length + pIdx + 1,
              open_new_tab: false,
            }))
            .filter((l) => !existingRoutes.has(l.route));
          links = [...links, ...customPageLinks];
        }

        return {
          ...base,
          links,
        };
      }

      return base;
    })
    .sort((a, b) => a.sort_order - b.sort_order);
}

export function sanitizeSvgIcon(svg) {
  if (!svg || typeof svg !== "string") return "";
  let sanitized = svg.trim();
  if (!/^<svg[\s>]/i.test(sanitized) || !/<\/svg>\s*$/i.test(sanitized)) {
    return "";
  }

  let prev;
  do {
    prev = sanitized;
    sanitized = sanitized
      .replace(/<script\b[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[\s\S]*?<\/style>/gi, "")
      .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
      .replace(/<object\b[\s\S]*?<\/object>/gi, "")
      .replace(/<embed\b[\s\S]*?<\/embed>/gi, "")
      .replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/gi, "")
      .replace(/<use\b[\s\S]*?<\/use>/gi, "")
      .replace(/<\/?(?:script|style|iframe|object|embed|foreignObject|use|meta|base|form|link)\b[^>]*\/?>/gi, "");
  } while (sanitized !== prev);

  sanitized = sanitized
    .replace(/(?:[\s/"'`]|^)on[a-z0-9_-]+\s*=\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[^\s>]+)/gi, " ")
    .replace(
      /\b(href|xlink:href|src)\s*=\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`|([^\s>]+))/gi,
      (match, attr, sq, dq, bq, uq) => {
        const val = (sq ?? dq ?? bq ?? uq ?? "").replace(/[\u0000-\u0020]+/g, "").toLowerCase();
        if (
          val.startsWith("javascript:") ||
          val.startsWith("vbscript:") ||
          val.startsWith("data:text/html") ||
          val.startsWith("data:image/svg+xml")
        ) {
          return `${attr}="#"`;
        }
        return match;
      }
    )
    .trim();

  return /^<svg[\s>]/i.test(sanitized) && /<\/svg>$/i.test(sanitized) ? sanitized : "";
}

export function normalizeTopBarItems(
  rawTopBar,
  { isUserLoggedIn = false, platform = "web" } = {}
) {
  const parsed = parseMenuPayload(rawTopBar);
  if (!parsed) return null;

  return parsed
    .filter((item) => isMenuItemVisible(item, { isUserLoggedIn, platform }))
    .map((item, idx) => {
      const parsedSort = Number(item?.sort_order);
      return {
        ...item,
        id: item.id || `tb_${idx + 1}`,
        title: item.title || "",
        route: item.route || "#",
        icon: item.icon || null,
        role_visibility: item.role_visibility || "all",
        platform_visibility: item.platform_visibility || "both",
        is_active: true,
        open_new_tab: Boolean(item.open_new_tab),
        sort_order: Number.isFinite(parsedSort) && parsedSort > 0 ? parsedSort : idx + 1,
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order);
}
