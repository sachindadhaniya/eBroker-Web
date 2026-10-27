"use client";
import enTranslation from "./en.json";
import hiTranslation from "./hi.json";
import guTranslation from "./gu.json";

export const getTranslationByLocale = (locale) => {
  if (typeof locale !== "string" || !locale.trim()) {
    return enTranslation;
  }

  const normalized = locale.trim().toLowerCase().split(/[-_]/)[0];

  switch (normalized) {
    case "hi":
      return hiTranslation;
    case "gu":
      return guTranslation;
    case "en":
    default:
      return enTranslation;
  }
};
