export function getApiHost() {
  const raw = (process.env.NEXT_PUBLIC_API_URL || "http://ebadmin.cc").trim();
  return raw.replace(/\/+$/, "").replace(/\/api$/, "");
}

export function getApiBaseUrl() {
  return `${getApiHost()}/api`;
}

export function getMediaHost() {
  const cname = (process.env.NEXT_PUBLIC_MEDIA_CNAME_DOMAIN || "").trim();
  if (cname) {
    const withProto = /^https?:\/\//i.test(cname) ? cname : `https://${cname}`;
    return withProto.replace(/\/+$/, "");
  }
  return getApiHost();
}

export function resolveMediaUrl(src) {
  if (typeof src !== "string") return "";
  let trimmed = src.trim();
  if (!trimmed) return "";
  const mediaHost = getMediaHost();
  trimmed = trimmed.replace(/^http:\/\/(?:127\.0\.0\.1|localhost):8000/, mediaHost);
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  // Keep Next.js local static/public paths intact
  if (
    trimmed.startsWith("/_next/") ||
    trimmed.startsWith("/assets/") ||
    /^\/(?:favicon|android-chrome|apple-touch-icon|site\.webmanifest)/i.test(trimmed)
  ) {
    return trimmed;
  }

  const cleanPath = trimmed.replace(/^\/+/, "");
  if (cleanPath.startsWith("storage/") || cleanPath.startsWith("images/")) {
    return `${mediaHost}/${cleanPath}`;
  }
  return `${mediaHost}/storage/${cleanPath}`;
}

export function isCrossOriginUrl(url) {
  if (typeof window === "undefined" || typeof url !== "string" || !url) return false;
  try {
    return new URL(url, window.location.origin).origin !== window.location.origin;
  } catch {
    return false;
  }
}
