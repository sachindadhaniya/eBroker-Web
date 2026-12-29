/**
 * Converts a hex color (#rgb, #rrggbb, or #rrggbbaa) into Tailwind's HSL triplet string
 * (e.g. "221 97% 50%") and normalized lightness [0..1] for contrast decisions.
 */
export function hexToHslTriplet(hex) {
  if (typeof hex !== "string") return null;
  const clean = hex.trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;

  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }

  return {
    triplet: `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`,
    lightness: l,
  };
}

/**
 * Applies Admin-configured colors, typography, radii, shadows, and mode tokens
 * to document.documentElement so both legacy CSS variables and Tailwind HSL tokens stay in sync.
 */
export function applyAdminTheme(data) {
  if (!data || typeof document === "undefined") return;

  const primaryColor = data?.theme_primary_color || data?.system_color || "#0453fb";
  const hoverColor = data?.theme_hover_color || "#0346d8";
  const headerBg = data?.main_header_bg_color || data?.header_background_color || "#ffffff";
  const headerText = data?.main_header_text_color || data?.header_text_color || "#1f2937";
  const headerBorder = data?.main_header_border_color || "";
  const topBarBg = data?.top_header_bg_color || data?.top_bar_background_color || primaryColor;
  const topBarText = data?.top_header_text_color || data?.top_bar_text_color || "#ffffff";
  const footerBg = data?.footer_bg_color || data?.footer_background_color || "#181818";
  const footerText = data?.footer_text_color || "#9ca3af";
  const footerHeading = data?.footer_heading_color || "#ffffff";
  const footerHover = data?.footer_hover_color || "";
  const breadcrumbBg = data?.breadcrumb_background_color || "";
  const breadcrumbText = data?.breadcrumb_text_color || "";
  const featuredBadgeBg = data?.badge_featured_bg_color || "#f59e0b";
  const verifiedBadgeBg = data?.badge_verified_bg_color || "#10b981";

  const root = document.documentElement;
  root.style.setProperty("--primary-color", primaryColor);
  root.style.setProperty("--primary-color-dark", hoverColor);
  root.style.setProperty("--primary-hover", hoverColor);
  root.style.setProperty("--primary-color-light", "#6b9dff");

  const primaryHsl = hexToHslTriplet(primaryColor);
  if (primaryHsl) {
    root.style.setProperty("--primary", primaryHsl.triplet);
    root.style.setProperty("--ring", primaryHsl.triplet);
    root.style.setProperty(
      "--primary-foreground",
      primaryHsl.lightness > 0.65 ? "222 47% 11%" : "0 0% 100%"
    );
  }

  const hoverHsl = hexToHslTriplet(hoverColor);
  if (hoverHsl) {
    root.style.setProperty("--primary-dark", hoverHsl.triplet);
  }

  root.style.setProperty("--header-bg", headerBg);
  root.style.setProperty("--header-text", headerText);
  if (headerBorder) root.style.setProperty("--header-border", headerBorder);
  root.style.setProperty("--top-bar-bg", topBarBg);
  root.style.setProperty("--top-bar-text", topBarText);
  root.style.setProperty("--footer-bg", footerBg);
  root.style.setProperty("--footer-text", footerText);
  root.style.setProperty("--footer-heading", footerHeading);
  if (footerHover) root.style.setProperty("--footer-hover", footerHover);
  if (breadcrumbBg) root.style.setProperty("--breadcrumb-bg", breadcrumbBg);
  if (breadcrumbText) root.style.setProperty("--breadcrumb-text", breadcrumbText);
  root.style.setProperty("--badge-featured-bg", featuredBadgeBg);
  root.style.setProperty("--badge-verified-bg", verifiedBadgeBg);

  if (data?.primary_font_family) {
    root.style.setProperty("--font-primary", `'${data.primary_font_family}', sans-serif`);
  }

  const radiusMap = { sharp: "4px", rounded: "12px", pill: "20px" };
  const shadowMap = {
    flat: "none",
    soft: "0 4px 20px -2px rgba(15, 23, 42, 0.08)",
    elevated: "0 16px 36px -6px rgba(15, 23, 42, 0.16)",
  };
  root.style.setProperty("--ui-radius", radiusMap[data?.ui_border_radius] || "12px");
  root.style.setProperty("--card-shadow", shadowMap[data?.card_shadow_style] || shadowMap.soft);
  if (data?.container_max_width) {
    root.style.setProperty("--container-max-width", data.container_max_width);
  }
  if (data?.ui_border_radius) root.setAttribute("data-ui-radius", data.ui_border_radius);
  if (data?.card_shadow_style) root.setAttribute("data-card-shadow", data.card_shadow_style);
  if (data?.button_style) root.setAttribute("data-button-style", data.button_style);
  if (data?.theme_mode) {
    const isDarkMode = data.theme_mode === "dark";
    root.setAttribute("data-theme", isDarkMode ? "dark" : "light");
    root.classList.toggle("dark", isDarkMode);
  }

  if (data?.category_background) {
    root.style.setProperty("--primary-category-background", data.category_background);
  }
  if (data?.sell_web_color) {
    root.style.setProperty("--primary-sell", data.sell_web_color);
  }
  if (data?.rent_web_color) {
    root.style.setProperty("--primary-rent", data.rent_web_color);
  }
  if (data?.sell_web_background_color) {
    root.style.setProperty("--primary-sell-bg", data.sell_web_background_color);
  }
  if (data?.rent_web_background_color) {
    root.style.setProperty("--primary-rent-bg", data.rent_web_background_color);
  }
}
