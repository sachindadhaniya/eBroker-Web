/**
 * Centralized 20-variant Header & Menu UI configuration for eBroker-Web.
 * Controlled dynamically from Admin -> Appearance Settings -> Web Header & Menu UI Style (web_header_style).
 */

export const HEADER_STYLE_VARIANTS = {
  option_1: {
    name: "Glassmorphic Sticky Header",
    topBarMode: "default",
    isDark: false,
    isBrandGradient: false,
    isCenterLogo: false,
    isUnderlineNav: false,
    showInlineSearch: false,
    showCommandK: false,
    showCategoryRibbon: false,
    showIconNav: false,
    outerWrapClass: "",
    shellClass: (scrolled) =>
      scrolled
        ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(15,23,42,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.45)]"
        : "bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/60",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:primaryColor px-3 py-1.5 rounded-full hover:bg-slate-100/90 dark:hover:bg-slate-800/80 transition-all duration-200",
    activeNavClass:
      "primaryBgLight primaryColor dark:bg-primary/15 dark:text-primary font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-slate-800 dark:text-slate-100",
    dropdownItemClass:
      "hover:primaryBgLight hover:primaryColor dark:hover:bg-slate-800/80 rounded-xl",
    locationPillClass:
      "bg-slate-100/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:primaryBorderColor dark:hover:border-slate-500 rounded-full",
    actionWrapClass: "",
    loginBtnClass: "primaryBg hover:brandBg text-white rounded-full shadow-sm hover:shadow",
  },
  option_2: {
    name: "Minimalist Single-Row",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200/70 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all duration-200",
    activeNavClass:
      "bg-slate-900 dark:bg-emerald-600 text-white font-semibold px-3.5 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass:
      "hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-xl",
    locationPillClass:
      "bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-full",
  },
  option_3: {
    name: "Dark Luxury Executive",
    topBarMode: "none",
    isDark: true,
    shellClass: () =>
      "bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-xl",
    navLinkClass:
      "text-slate-300 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/10 transition-all duration-200",
    activeNavClass:
      "bg-emerald-500/20 text-emerald-400 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl text-slate-100",
    dropdownItemClass: "hover:bg-slate-800 hover:text-emerald-400 rounded-xl",
    locationPillClass:
      "bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-500 rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full",
  },
  option_4: {
    name: "Compact Dual-Bar",
    topBarMode: "dark",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b-2 border-emerald-600/20 dark:border-emerald-500/30 shadow-md",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-emerald-50/70 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass: "bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass:
      "hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-lg",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg",
    actionWrapClass: "",
    loginBtnClass:
      "bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-lg",
  },
  option_5: {
    name: "Integrated Search Header",
    topBarMode: "none",
    isDark: false,
    showInlineSearch: true,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-2.5 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-full",
  },
  option_6: {
    name: "Floating Pill Island",
    topBarMode: "none",
    isDark: false,
    outerWrapClass: "px-3 pt-2.5",
    shellClass: () =>
      "max-w-7xl mx-auto rounded-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-2xl",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass: "bg-emerald-600 text-white font-semibold px-3.5 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-full",
  },
  option_7: {
    name: "Category Ribbon Sub-Bar",
    topBarMode: "none",
    isDark: false,
    showCategoryRibbon: true,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-full",
  },
  option_8: {
    name: "Bold Brand Gradient",
    topBarMode: "none",
    isDark: true,
    isBrandGradient: true,
    shellClass: () =>
      "bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white shadow-xl border-b border-white/15",
    navLinkClass:
      "text-white/90 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/15 transition-all duration-200",
    activeNavClass: "bg-white/20 text-white font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-white/15 border border-white/25 text-white hover:bg-white/25 rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-white hover:bg-emerald-50 text-emerald-800 font-bold rounded-full",
  },
  option_9: {
    name: "Split Center-Logo Editorial",
    topBarMode: "none",
    isDark: false,
    isCenterLogo: true,
    shellClass: () =>
      "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-full",
  },
  option_10: {
    name: "Command-Palette (Ctrl+K) SaaS",
    topBarMode: "none",
    isDark: true,
    showCommandK: true,
    shellClass: () =>
      "bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-lg",
    navLinkClass:
      "text-slate-300 hover:text-white px-3 py-1.5 rounded-xl hover:bg-white/10 transition-all duration-200",
    activeNavClass:
      "bg-cyan-500/20 text-cyan-300 font-semibold px-3 py-1.5 rounded-xl",
    dropdownClass:
      "bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl text-slate-100",
    dropdownItemClass: "hover:bg-slate-800 hover:text-cyan-300 rounded-xl",
    locationPillClass:
      "bg-slate-800 border border-slate-700 text-slate-200 rounded-xl",
    actionWrapClass: "",
    loginBtnClass:
      "bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl",
  },
  option_11: {
    name: "Buy / Rent / Projects Tabbed",
    topBarMode: "tabbed",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-lg",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg",
  },
  option_12: {
    name: "Warm Cream Boutique",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-[#FAF7F2] dark:bg-stone-950 border-b border-amber-200/70 dark:border-stone-800 text-stone-900 dark:text-stone-100 shadow-sm",
    navLinkClass:
      "text-stone-700 dark:text-stone-200 hover:text-amber-800 dark:hover:text-amber-400 px-3 py-1.5 rounded-full hover:bg-amber-100/60 dark:hover:bg-stone-800 transition-all duration-200",
    activeNavClass: "bg-amber-700 text-white font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-[#FAF7F2] dark:bg-stone-900 border border-amber-200 dark:border-stone-700 rounded-2xl shadow-2xl text-stone-900 dark:text-stone-100",
    dropdownItemClass:
      "hover:bg-amber-100/70 dark:hover:bg-stone-800 rounded-xl",
    locationPillClass:
      "bg-white dark:bg-stone-900 border border-amber-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass: "bg-amber-700 hover:bg-amber-800 text-white rounded-full",
  },
  option_13: {
    name: "Center Search-Pill (Airbnb Style)",
    topBarMode: "none",
    isDark: false,
    showInlineSearch: true,
    showCategoryRibbon: true,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-2.5 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-sm rounded-full",
    actionWrapClass: "",
    loginBtnClass:
      "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:shadow-md rounded-full",
  },
  option_14: {
    name: "Pro Real-Estate Portal",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-md",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-md hover:bg-emerald-50 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-500/20",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-lg",
    locationPillClass:
      "bg-emerald-50 dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-emerald-800 dark:text-emerald-300 rounded-md",
    actionWrapClass: "",
    loginBtnClass:
      "bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white rounded-lg",
  },
  option_15: {
    name: "Crisp Underline Tabs",
    topBarMode: "none",
    isDark: false,
    isUnderlineNav: true,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800",
    navLinkClass:
      "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 px-2 py-2 border-b-2 border-transparent hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200",
    activeNavClass:
      "text-emerald-700 dark:text-emerald-400 font-semibold px-2 py-2 border-b-2 border-emerald-600 dark:border-emerald-400",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass:
      "hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-lg",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg",
  },
  option_16: {
    name: "Two-Tone Action Capsule",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass:
      "xl:bg-emerald-600/10 xl:border xl:border-emerald-600/20 xl:rounded-full xl:p-1",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-full",
  },
  option_17: {
    name: "Borderless Soft Shadow",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-xl",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl",
  },
  option_18: {
    name: "Live Stats Strip + Clean Nav",
    topBarMode: "ticker",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-full",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-full",
  },
  option_19: {
    name: "Icon + Label Mega-Bar",
    topBarMode: "none",
    isDark: false,
    showIconNav: true,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold px-3 py-1.5 rounded-xl",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl",
    actionWrapClass: "",
    loginBtnClass: "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl",
  },
  option_20: {
    name: "White + Midnight Split",
    topBarMode: "none",
    isDark: false,
    shellClass: () =>
      "bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-md",
    navLinkClass:
      "text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200",
    activeNavClass:
      "bg-slate-900 dark:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg",
    dropdownClass:
      "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl text-slate-800 dark:text-slate-100",
    dropdownItemClass: "hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl",
    locationPillClass:
      "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg",
    actionWrapClass: "xl:bg-slate-900 xl:text-white xl:rounded-xl xl:p-1.5",
    loginBtnClass:
      "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg",
  },
};

export function getHeaderStyleConfig(styleKey = "option_1") {
  return HEADER_STYLE_VARIANTS[styleKey] || HEADER_STYLE_VARIANTS.option_1;
}

const MENU_ITEM_META = {
  all_properties: { icon: "🏠", subtitle: "Browse all verified flats, villas & plots", tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  featured_properties: { icon: "⭐", subtitle: "Handpicked premium listings", tint: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  bank_auctions: { icon: "🏦", subtitle: "Foreclosure & bank auction deals", tint: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  rent_agreement: { icon: "📝", subtitle: "Instant digital rental agreements", tint: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  most_viewed_properties: { icon: "🔥", subtitle: "Trending homes buyers are viewing", tint: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  properties_by_cities: { icon: "📍", subtitle: "Explore listings across top cities", tint: "bg-teal-500/15 text-teal-600 dark:text-teal-400" },
  all_projects: { icon: "🏗️", subtitle: "RERA-approved new developments", tint: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  featured_projects: { icon: "✨", subtitle: "Flagship builder launches", tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  most_viewed_projects: { icon: "📈", subtitle: "Most searched residential projects", tint: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  most_favourite_projects: { icon: "❤️", subtitle: "Top saved projects by buyers", tint: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  developers_dir: { icon: "🏢", subtitle: "Verified real estate builders", tint: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  agencies_dir: { icon: "🤝", subtitle: "Trusted brokerage partners", tint: "bg-purple-500/15 text-purple-600 dark:text-purple-400" },
  calculators: { icon: "🧮", subtitle: "EMI & home loan eligibility", tint: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  areaConverter: { icon: "📐", subtitle: "Sqft, Sqyd, Acre & Guntha converter", tint: "bg-teal-500/15 text-teal-600 dark:text-teal-400" },
  rera_verify: { icon: "🛡️", subtitle: "Verify project RERA registration", tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  subscription_plan: { icon: "💎", subtitle: "Plans for owners, agents & builders", tint: "bg-purple-500/15 text-purple-600 dark:text-purple-400" },
  articles: { icon: "📰", subtitle: "Market trends & buyer guides", tint: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  faqs: { icon: "❓", subtitle: "Answers to common questions", tint: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  about_us: { icon: "ℹ️", subtitle: "Learn about our platform", tint: "bg-slate-500/15 text-slate-600 dark:text-slate-400" },
  contact_us: { icon: "📞", subtitle: "Get in touch with our team", tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  terms_and_conditions: { icon: "📜", subtitle: "Platform terms of use", tint: "bg-slate-500/15 text-slate-600 dark:text-slate-400" },
  privacy_policy: { icon: "🔒", subtitle: "How we protect your data", tint: "bg-slate-500/15 text-slate-600 dark:text-slate-400" },
};

const MENU_ITEM_ALIASES = {
  allProperties: "all_properties",
  featuredProperties: "featured_properties",
  bankAuctions: "bank_auctions",
  rentAgreement: "rent_agreement",
  mostViewedProperties: "most_viewed_properties",
  propertiesByCities: "properties_by_cities",
  allProjects: "all_projects",
  featuredProjects: "featured_projects",
  mostViewedProjects: "most_viewed_projects",
  mostFavouriteProjects: "most_favourite_projects",
  developers: "developers_dir",
  agencies: "agencies_dir",
  reraVerify: "rera_verify",
  subscriptionPlan: "subscription_plan",
  aboutUs: "about_us",
  contactUs: "contact_us",
  termsAndConditions: "terms_and_conditions",
  privacyPolicy: "privacy_policy",
};

export function getMenuItemMeta(key = "") {
  const normalized = MENU_ITEM_ALIASES[key] || key;
  return MENU_ITEM_META[normalized] || {
    icon: "→",
    subtitle: "",
    tint: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  };
}
