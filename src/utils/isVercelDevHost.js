/**
 * Checks whether the current request or environment is the Vercel development host
 * (e-broker-nextjs.vercel.app or any *.vercel.app preview domain).
 *
 * @param {string} [customHost] - Optional host header from SSR (e.g. ctx.req.headers.host)
 * @returns {boolean}
 */
export const isVercelDevHost = (customHost = "") => {
  const envWebUrl = (process.env.NEXT_PUBLIC_WEB_URL || "").toLowerCase();

  // 1. Resolve hostname from argument, or window.location if in browser
  const rawHost =
    customHost ||
    (typeof window !== "undefined" ? window.location.hostname : "");
  const host = rawHost.toLowerCase();

  // If a host was resolved, test against Vercel development hostnames
  if (host) {
    return host === "e-broker-nextjs.vercel.app" || host.endsWith(".vercel.app");
  }

  // 2. Fallback for SSR/build-time where no host header is passed: check env URL
  return (
    envWebUrl.includes("e-broker-nextjs.vercel.app") ||
    envWebUrl.includes(".vercel.app")
  );
};
