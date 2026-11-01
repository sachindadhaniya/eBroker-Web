// A language code the URL may carry. The build-time list guards against unresolved path segments (like the literal "[lang]" placeholder); a static export also accepts languages the live API lists, since an admin can add one after the export
export const isKnownLanguageCode = (code, buildTimeCodes = [], liveLanguages = []) => {
  if (!code) return false;
  if (buildTimeCodes.includes(code)) return true;
  return process.env.NEXT_PUBLIC_SEO === "false" && (liveLanguages || []).some((language) => language.code === code);
};
