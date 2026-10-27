// Decodes a JWT's payload without verifying its signature — safe since it's only used to decide whether to attach the token server-side, and the backend re-validates on every request; returns null (not a real JWT, or no exp claim) for opaque backend tokens, since the backend isn't guaranteed to issue JWTs, so this is best-effort only.
export const decodeJwtExpiry = (token) => {
  try {
    const segments = token.split(".");
    if (segments.length !== 3) return null;
    const base64 = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(base64, "base64").toString("utf-8");
    const payload = JSON.parse(json);
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
};

// Reads the httpOnly auth_token cookie and returns it if present. A decodable JWT past its exp is rejected; an opaque (non-JWT) token is trusted as-is since its own Max-Age (set in set-token.js) stops the browser from sending it once stale. Never throws.
export const getValidAuthToken = (req) => {
  const token = req.cookies?.auth_token;
  if (!token) return null;

  const exp = decodeJwtExpiry(token);
  if (exp && exp * 1000 <= Date.now()) return null;

  return token;
};
