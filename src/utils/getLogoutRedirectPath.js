import manifest from "@/lib/localeManifest.generated.json";

// Where a forced logout lands: the home page in the visitor's current language, so an Arabic session doesn't end on the English home. The default language keeps the bare "/" (the same omit rule links follow); a static export compares against the build-time default, like useSiteDefaultLanguage.
export const getLogoutRedirectPath = ({ activeLanguage, defaultLanguage }) => {
  const siteDefault = process.env.NEXT_PUBLIC_SEO === "false" && manifest.defaultLang ? manifest.defaultLang : defaultLanguage || "en";
  if (!activeLanguage || activeLanguage === siteDefault) return "/";
  return `/${activeLanguage}/`;
};
