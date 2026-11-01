import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { useIsCountrySynced } from "@/hooks/useIsCountrySynced";
import manifest from "@/lib/localeManifest.generated.json";
import { isKnownLanguageCode } from "@/utils/isKnownLanguageCode";

// Language/country a localized fetch should be keyed on, plus whether Redux has caught up with the URL. Axios reads Content-Language/X-Country-Id from Redux, which lags the URL on a language/country switch — key on these values and add `isReady` to `enabled` (or bail out of the effect) so the refetch never goes out with the previous header.
export const useLocaleScope = () => {
  const router = useRouter();
  const language = useSelector((state) => state.LanguageSettings?.active_language);
  const loadedLanguageCode = useSelector((state) => state.LanguageSettings?.current_language?.code);
  const isLanguageLoaded = useSelector((state) => state.LanguageSettings?.isLanguageLoaded);
  const availableLanguages = useSelector((state) => state.LanguageSettings?.languages);
  const activeCountryId = useSelector((state) => state.CountrySettings?.active_country?.id) ?? null;
  const isCountrySynced = useIsCountrySynced();

  const urlLang = router.query?.lang;
  const isLanguageSynced = !isKnownLanguageCode(urlLang, manifest.languageCodes, availableLanguages) || loadedLanguageCode === urlLang;

  return {
    language,
    activeCountryId,
    isReady: Boolean(isLanguageLoaded) && isLanguageSynced && isCountrySynced,
  };
};
