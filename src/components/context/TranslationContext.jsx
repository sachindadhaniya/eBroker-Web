import { getTranslationByLocale, loadTranslationByLocale } from "@/utils/translation";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { languageDataQueryDef } from "@/lib/siteQueries";
import { useResolvedLocale } from "@/hooks/useResolvedLocale";

const TranslationContext = createContext();

export const useTranslation = () => {
  return useContext(TranslationContext);
};

export const TranslationProvider = ({ children }) => {
  // Use current_language for translations from Redux
  const translations = useSelector(
    (state) => state.LanguageSettings?.current_language?.file_name
  );

  // Use active_language as the current locale (user selected or default)
  const activeLocale = useSelector(
    (state) => state.LanguageSettings?.active_language
  );

  // Fallback to default_language if active_language is not set
  const defaultLocale = useSelector(
    (state) => state.LanguageSettings?.default_language
  );

  const currentLocale = activeLocale || defaultLocale;

  // Same reduxActiveLanguage || ssrResolvedLocale chain as Home.jsx: matches SSR's query key (no hydration mismatch) and follows Redux once a language switch dispatches.
  const reduxActiveLanguage = useSelector((state) => state.LanguageSettings?.current_language?.code);
  const ssrResolvedLocale = useResolvedLocale();
  const activeLanguage = reduxActiveLanguage || ssrResolvedLocale;

  const languageDataQuery = useQuery(languageDataQueryDef(activeLanguage));
  const [localFallback, setLocalFallback] = useState(() => getTranslationByLocale(currentLocale));

  useEffect(() => {
    let active = true;
    loadTranslationByLocale(currentLocale).then((data) => {
      if (active && data) {
        setLocalFallback(data);
      }
    });
    return () => {
      active = false;
    };
  }, [currentLocale]);

  const ssrTranslations = languageDataQuery.data?.file_name;

  const t = useCallback(
    (label) => {
      // First try to use translations from Redux
      if (translations && translations[label]) {
        return translations[label];
      }

      // Fall back to the languageData query every migrated page prefetches server-side (src/lib/siteQueries.js): covers the gap before Redux's client-only language bootstrap completes, so SSR output and the matching initial client render show real localized text instead of English or a raw key.
      if (ssrTranslations && ssrTranslations[label]) {
        return ssrTranslations[label];
      }

      // Fallback to lazy-loaded local translations if Redux translations are missing
      if (localFallback && localFallback[label]) {
        return localFallback[label];
      }

      // Return the label itself as last resort
      return label;
    },
    [translations, ssrTranslations, localFallback]
  );

  return (
    <TranslationContext.Provider value={t}>
      {children}
    </TranslationContext.Provider>
  );
};
