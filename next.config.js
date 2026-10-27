/** @type {import('next').NextConfig} */
const path = require("path");
const fs = require("fs");

<<<<<<< HEAD
const extractHostname = (val) => {
  if (!val || typeof val !== "string") return null;
  const clean = val.trim();
  if (!clean) return null;
  try {
    const url = clean.startsWith("http://") || clean.startsWith("https://")
      ? new URL(clean)
      : new URL(`https://${clean}`);
    return {
      hostname: url.hostname.toLowerCase(),
      protocol: url.protocol.replace(":", "") || "https",
    };
  } catch {
    return null;
  }
};

// Verified media hostnames backed by evidence from backend services, tests, and scraper configurations
const verifiedHttpsHosts = [
  "dev-ebroker.thewrteam.in",
  "ebroker.wrteam.me",
  "lh3.googleusercontent.com",
  "img.99acres.com",
  "static.99acres.com",
  "img.magicbricks.com",
  "is1-2.housingcdn.com",
  "is1-3.housingcdn.com",
];

const remotePatterns = verifiedHttpsHosts.map((hostname) => ({
  protocol: "https",
  hostname,
  pathname: "/**",
}));

// Local development host patterns
remotePatterns.push(
  { protocol: "http", hostname: "localhost", pathname: "/**" },
  { protocol: "http", hostname: "127.0.0.1", pathname: "/**" }
);

// Dynamically add backend API host if configured and not already present
const apiHostConfig = extractHostname(process.env.NEXT_PUBLIC_API_URL);
if (apiHostConfig && !remotePatterns.some((p) => p.hostname === apiHostConfig.hostname)) {
  remotePatterns.push({
    protocol: apiHostConfig.protocol,
    hostname: apiHostConfig.hostname,
    pathname: "/**",
  });
}

// Dynamically add custom media CNAME domain if configured
const cnameConfig = extractHostname(process.env.NEXT_PUBLIC_MEDIA_CNAME_DOMAIN);
if (cnameConfig && !remotePatterns.some((p) => p.hostname === cnameConfig.hostname)) {
  remotePatterns.push({
    protocol: cnameConfig.protocol,
    hostname: cnameConfig.hostname,
    pathname: "/**",
  });
}
=======
// Build a remotePattern from the .env backend URL so it always matches the actual API host, not a hardcoded domain.
const remotePatterns = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
    pathname: "**",
  },
  {
    protocol: "https",
    hostname: "*.googleusercontent.com",
    pathname: "**",
  },
];

if (process.env.NEXT_PUBLIC_API_URL) {
  try {
    const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL);
    remotePatterns.push({
      protocol: apiUrl.protocol.replace(":", ""),
      hostname: apiUrl.hostname,
      port: apiUrl.port || "",
      pathname: "**",
    });
  } catch (e) {
    // ignore invalid/missing NEXT_PUBLIC_API_URL at build time
  }
}

// Vercel (VERCEL=1) is only dev/demo previews, so keep images unoptimized there; static export (NEXT_PUBLIC_SEO=false) also can't use Next.js image optimization — enabled everywhere else (e.g. a client's own VPS with SEO/SSR on).
const isVercel = process.env.VERCEL === "1";
const isStaticExport = process.env.NEXT_PUBLIC_SEO === "false";
>>>>>>> stage/pre-merge-working-tree

const nextConfig = {
  reactStrictMode: false,
  experimental: {},
  images: {
    remotePatterns,
<<<<<<< HEAD
    unoptimized: process.env.NEXT_PUBLIC_SEO === "false",
=======
    unoptimized: isVercel || isStaticExport,
>>>>>>> stage/pre-merge-working-tree
  },
  trailingSlash: true,
  devIndicators: {
    buildActivity: false,
  },
};
if (process.env.NEXT_PUBLIC_SEO === "false") {
  nextConfig.output = "export";
  nextConfig.exportPathMap = async (defaultPathMap, { dir, outDir }) => {
    if (dir && outDir && fs.existsSync(path.join(dir, ".htaccess"))) {
      fs.copyFileSync(
        path.join(dir, ".htaccess"),
        path.join(outDir, ".htaccess"),
      );
    } else {
    }
    return defaultPathMap;
  };
}
if (process.env.NEXT_OUTPUT_STANDALONE === "true" || process.env.VERCEL === "1") {
  nextConfig.output = "standalone";
  delete nextConfig.exportPathMap;
}
module.exports = nextConfig;
