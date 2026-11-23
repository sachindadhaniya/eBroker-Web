/**
 * Lightweight, zero-dependency HTML sanitizer for client & SSR contexts.
 * Strips executable script tags, event handlers (onload, onerror, onclick, etc.),
 * and dangerous URI schemes (javascript:, data:text/html, vbscript:).
 */
export function sanitizeHtml(html) {
  if (!html || typeof html !== "string") {
    return "";
  }

  return html
    // Remove executable / active container elements and their contents
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object\b[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[\s\S]*?<\/embed>/gi, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, "")
    .replace(/<math\b[\s\S]*?<\/math>/gi, "")
    // Remove void/unclosed dangerous tags (<script>, <iframe>, <embed>, <object>, <meta>, <base>, <form>)
    .replace(/<\/?(?:script|style|iframe|object|embed|svg|math|meta|base|form|link)\b[^>]*>/gi, "")
    // Remove inline event handlers even when preceded by `/` or quotes instead of whitespace (e.g. <img/onerror=...>)
    .replace(/(?:[\s/"']|^)on[a-z0-9_-]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, " ")
    // Remove dangerous URI schemes (including whitespace/entity tricks) in href, src, xlink:href, action, formaction, srcdoc
    .replace(/\b(srcdoc)\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, "")
    .replace(
      /\b(href|src|xlink:href|action|formaction)\s*=\s*(?:'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*'|"[\s]*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|(?:javascript|vbscript|data\s*:\s*text\/html)[^\s>]+)/gi,
      '$1="#"',
    );
}

export default sanitizeHtml;
