import crypto from "crypto";
import { invalidateLanguageDataCache } from "@/lib/languageDataCache";
import { invalidateWebSettingsCache } from "@/lib/webSettingsCache";

// Read developer revalidation secret from environment variable (must not be hardcoded in source).
const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET || "";

const safeCompare = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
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
