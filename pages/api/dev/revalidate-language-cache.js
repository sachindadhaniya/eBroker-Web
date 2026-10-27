import crypto from "crypto";
import { invalidateLanguageDataCache } from "@/lib/languageDataCache";
import { invalidateWebSettingsCache } from "@/lib/webSettingsCache";

// Static developer secret for POST /api/dev/revalidate-language-cache (header: x-revalidate-secret); rotate by changing this value and deploying, no env var to update separately.
const REVALIDATE_SECRET = "d8dbdb0997f99954d7ea2e1c6645779e3b9819542af7a384c4957b7c3326ec86";

const safeCompare = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const providedSecret = req.headers["x-revalidate-secret"];
  if (!safeCompare(providedSecret, REVALIDATE_SECRET)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Shared route for language data (languageDataCache.js) and web settings (webSettingsCache.js) caches; webSettings is a single global entry (not keyed by locale) so it's always cleared regardless of localeCode.
  const { localeCode } = req.body || {};
  invalidateLanguageDataCache(localeCode);
  invalidateWebSettingsCache();

  return res.status(200).json({
    success: true,
    invalidated: { languageData: localeCode || "all", webSettings: "all" },
  });
}
