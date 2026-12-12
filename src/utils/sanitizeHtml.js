const NAMED_ENTITIES = {
  colon: ":",
  tab: "\t",
  newline: "\n",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function decodeHtmlEntities(str) {
  return str
    .replace(/&#(\d+);?/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

function isDangerousUri(rawValue) {
  const decoded = decodeHtmlEntities(rawValue);
  // Strip ASCII control chars and whitespace used to obfuscate schemes (e.g. java\tscript:)
  const normalized = decoded.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  return (
    normalized.startsWith("javascript:") ||
    normalized.startsWith("vbscript:") ||
    normalized.startsWith("data:text/html") ||
    normalized.startsWith("data:image/svg+xml")
  );
}

/**
 * Lightweight, zero-dependency HTML sanitizer for client & SSR contexts.
 * Iteratively strips executable/container tags, event handlers, and obfuscated
 * dangerous URI schemes (javascript:, vbscript:, data:text/html, data:image/svg+xml).
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== "string") {
    return "";
  }

  let sanitized = html;
  let prev;
  // Iteratively strip dangerous container/void tags to defeat nested payloads (e.g. <scr<script>ipt>)
  do {
    prev = sanitized;
    sanitized = sanitized
      .replace(/<script\b[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[\s\S]*?<\/style>/gi, "")
      .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
      .replace(/<object\b[\s\S]*?<\/object>/gi, "")
      .replace(/<embed\b[\s\S]*?<\/embed>/gi, "")
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, "")
      .replace(/<math\b[\s\S]*?<\/math>/gi, "")
      .replace(/<\/?(?:script|style|iframe|object|embed|svg|math|meta|base|form|link)\b[^>]*>/gi, "");
  } while (sanitized !== prev);

  // Remove inline event handlers even when preceded by `/` or quotes instead of whitespace
  sanitized = sanitized
    .replace(/(?:[\s/"'`]|^)on[a-z0-9_-]+\s*=\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[^\s>]+)/gi, " ")
    // Remove srcdoc attributes
    .replace(/\bsrcdoc\s*=\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[^\s>]+)/gi, "")
    // Neutralize obfuscated dangerous URI schemes in URL attributes
    .replace(
      /\b(href|src|xlink:href|action|formaction)\s*=\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`|([^\s>]+))/gi,
      (match, attr, sq, dq, bq, uq) => {
        const val = sq ?? dq ?? bq ?? uq ?? "";
        return isDangerousUri(val) ? `${attr}="#"` : match;
      },
    );

  return sanitized;
}

export default sanitizeHtml;
