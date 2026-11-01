import { useSelector } from "react-redux";
import manifest from "@/lib/localeManifest.generated.json";

// The site's admin-configured default language (e.g. "fr", not necessarily "en") —
// see languageSlice's default_language, populated from web-settings in Layout.jsx.
// "en" is only a last-resort fallback for the brief window before that fetch resolves.
// A static export is the exception: its rewrites and .htaccess were generated from the manifest's default, so links must be built against that same value or an admin change would send visitors to the wrong language until a re-export.
export const useSiteDefaultLanguage = () => {
  const reduxDefault = useSelector((state) => state.LanguageSettings?.default_language);
  if (process.env.NEXT_PUBLIC_SEO === "false" && manifest.defaultLang) return manifest.defaultLang;
  return reduxDefault || "en";
};
