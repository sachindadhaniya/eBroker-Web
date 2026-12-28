import { decodeJwtExpiry } from "@/utils/serverAuthToken";

const isProduction = process.env.NODE_ENV === "production";
// Fallback for opaque (non-JWT) backend tokens with no exp claim to derive a real lifetime from. Re-synced on every full page load (see AuthCookieSync), so this just needs to comfortably outlive a browsing session — a soft cap: worst case a stale cookie makes SSR personalization silently fall back to anonymous, never breaks anything.
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (isProduction) {
    const allowedOrigin = process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/$/, "");
    const origin = req.headers.origin;
    if (allowedOrigin && origin && origin.replace(/\/$/, "") !== allowedOrigin) {
      return res.status(403).json({ error: "Invalid origin" });
    }
  }

  const { token } = req.body || {};
  if (typeof token !== "string" || !token) {
    return res.status(400).json({ error: "Missing token" });
  }
  // Reject tokens containing Set-Cookie delimiters or control characters (prevents cookie-attribute injection).
  if (!/^[A-Za-z0-9._|~+-]+$/.test(token)) {
    return res.status(400).json({ error: "Invalid token format" });
  }

  const exp = decodeJwtExpiry(token);
  const maxAgeSeconds = exp !== null ? Math.floor(exp - Date.now() / 1000) : DEFAULT_MAX_AGE_SECONDS;
  if (maxAgeSeconds <= 0) {
    return res.status(400).json({ error: "Token already expired" });
  }

  const cookieParts = [
    `auth_token=${token}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProduction) cookieParts.push("Secure");

  res.setHeader("Set-Cookie", cookieParts.join("; "));
  return res.status(200).json({ success: true });
}
