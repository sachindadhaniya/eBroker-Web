import DOMPurify from "isomorphic-dompurify";

/**
 * Production HTML sanitizer powered by DOMPurify (SSR + client safe).
 * Replaces the previous regex-based sanitizer to protect against mutation XSS
 * and obfuscated URI/event-handler payloads.
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== "string") {
    return "";
  }

  return DOMPurify.sanitize(html, {
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "meta", "base", "link"],
    FORBID_ATTR: ["srcdoc", "formaction"],
    USE_PROFILES: { html: true },
  });
}

export default sanitizeHtml;
