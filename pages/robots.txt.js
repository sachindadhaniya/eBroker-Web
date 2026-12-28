export async function getServerSideProps({ req, res }) {
  const forwardedProto = String(req?.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : "https";
  const host = String(req?.headers?.["x-forwarded-host"] || req?.headers?.host || "")
    .split(",")[0]
    .trim();

  const fallbackOrigin = String(process.env.NEXT_PUBLIC_WEB_URL || "https://square29.in").replace(/\/+$/, "");
  const isSafeHost = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(host);
  const origin = isSafeHost ? `${proto}://${host}` : fallbackOrigin;

  const content = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /user/",
    "Disallow: /agent/",
    "Disallow: /builder/",
    "Disallow: /builder-team/",
    "Disallow: /agency/",
    "Disallow: /developer/",
    "Disallow: /my-property/",
    "Disallow: /my-project/",
    "Disallow: /post-property/",
    "Disallow: /user-register/",
    "Disallow: /login/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
  res.write(content);
  res.end();

  return { props: {} };
}

export default function RobotsTxt() {
  return null;
}
