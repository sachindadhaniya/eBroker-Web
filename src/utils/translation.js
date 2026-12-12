"use client";

const localeCache = {};
const inFlightLoads = {};

const normalizeLocale = (locale) => {
  if (typeof locale !== "string" || !locale.trim()) {
    return "en";
  }
  const normalized = locale.trim().toLowerCase().split(/[-_]/)[0];
  return normalized === "hi" || normalized === "gu" ? normalized : "en";
};

const importLocaleJson = (normalized) => {
  switch (normalized) {
    case "hi":
      return import("./hi.json");
    case "gu":
      return import("./gu.json");
    case "en":
    default:
      return import("./en.json");
  }
};

export const loadTranslationByLocale = async (locale) => {
  const normalized = normalizeLocale(locale);
  if (localeCache[normalized]) {
    return localeCache[normalized];
  }
  if (!inFlightLoads[normalized]) {
    inFlightLoads[normalized] = importLocaleJson(normalized)
      .then((mod) => {
        const data = mod?.default || mod || {};
        localeCache[normalized] = data;
        return data;
      })
      .catch(() => ({}))
      .finally(() => {
        delete inFlightLoads[normalized];
      });
  }
  return inFlightLoads[normalized];
};

export const getTranslationByLocale = (locale) => {
  const normalized = normalizeLocale(locale);
  if (localeCache[normalized]) {
    return localeCache[normalized];
  }
  if (typeof window !== "undefined") {
    void loadTranslationByLocale(normalized);
  }
  return localeCache.en || {};
};
