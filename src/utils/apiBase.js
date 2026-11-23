export function getApiHost() {
  const raw = (process.env.NEXT_PUBLIC_API_URL || "http://ebadmin.cc").trim();
  return raw.replace(/\/+$/, "").replace(/\/api$/, "");
}

export function getApiBaseUrl() {
  return `${getApiHost()}/api`;
}
