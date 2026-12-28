const isProduction = process.env.NODE_ENV === "production";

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

  const cookieParts = ["auth_token=", "HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=0"];
  if (isProduction) cookieParts.push("Secure");

  res.setHeader("Set-Cookie", cookieParts.join("; "));
  return res.status(200).json({ success: true });
}
