/**
 * Locale- and currency-aware formatter for prices across Web components.
 * Falls back to the browser locale or "en-IN" / "INR" when no explicit
 * currency or locale is provided, keeping existing views backwards-compatible.
 */
export function getActiveLocale(explicitLocale) {
  if (explicitLocale && typeof explicitLocale === "string") {
    return explicitLocale;
  }
  if (typeof window !== "undefined") {
    try {
      const lang = document.documentElement?.lang;
      if (lang) return lang;
    } catch (_) {
      // ignore
    }
    if (window.navigator?.language) {
      return window.navigator.language;
    }
  }
  return "en-IN";
}

export function getActiveCurrency(explicitCurrency) {
  if (explicitCurrency && typeof explicitCurrency === "string") {
    return explicitCurrency.toUpperCase();
  }
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage?.getItem("selected_currency");
      if (stored && /^[A-Za-z]{3}$/.test(stored.trim())) {
        return stored.trim().toUpperCase();
      }
    } catch (_) {
      // ignore
    }
  }
  return "INR";
}

export function formatCurrency(amount, options = {}) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return "";
  }
  const {
    currency,
    locale,
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
    notation,
  } = options;

  const resolvedCurrency = getActiveCurrency(currency);
  const resolvedLocale =
    locale || (resolvedCurrency === "INR" ? "en-IN" : getActiveLocale(locale));

  const formatOptions = {
    style: "currency",
    currency: resolvedCurrency,
    minimumFractionDigits,
    maximumFractionDigits,
    ...(notation ? { notation } : {}),
  };

  try {
    return new Intl.NumberFormat(resolvedLocale, formatOptions).format(numeric);
  } catch (_) {
    return `${resolvedCurrency} ${numeric.toLocaleString("en-US", {
      minimumFractionDigits,
      maximumFractionDigits,
    })}`;
  }
}

export default formatCurrency;
