/** @type {import('next').NextConfig} */
const path = require("path");
const fs = require("fs");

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
      port: url.port || "",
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
  "*.googleusercontent.com",
  "images.unsplash.com",
  "img.99acres.com",
  "static.99acres.com",
  "img.magicbricks.com",
  "is1-2.housingcdn.com",
  "is1-3.housingcdn.com",
  "imagecdn.99acres.com",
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
    port: apiHostConfig.port,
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

const isVercel = process.env.VERCEL === "1";
const isDev = process.env.NODE_ENV !== "production" || process.argv.some(arg => arg.includes("dev"));
const isStaticExport = process.env.NEXT_PUBLIC_SEO === "false" && !isDev;

const nextConfig = {
  reactStrictMode: false,
  swcMinify: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  experimental: {},
  images: {
    remotePatterns,
    unoptimized: isVercel || isStaticExport,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
  },
  trailingSlash: true,
  devIndicators: {
    buildActivity: false,
  },
};

if (!isStaticExport && !isDev) {
  nextConfig.headers = async () => [
    {
      source: "/_next/static/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/static/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    },
  ];
}

if (isStaticExport) {
  nextConfig.output = "export";
  nextConfig.exportPathMap = async (defaultPathMap, { dir, outDir }) => {
    if (dir && outDir && fs.existsSync(path.join(dir, ".htaccess"))) {
      fs.copyFileSync(
        path.join(dir, ".htaccess"),
        path.join(outDir, ".htaccess"),
      );
    }
    return defaultPathMap;
  };
}

if (process.env.NEXT_OUTPUT_STANDALONE === "true" || process.env.VERCEL === "1") {
  nextConfig.output = "standalone";
  delete nextConfig.exportPathMap;
}

module.exports = nextConfig;
