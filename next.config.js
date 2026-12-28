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
  "square29.in",
  "*.square29.in",
  "imagecdn.square29.in",
  "99acres.com",
  "*.99acres.com",
  "newprojects.99acres.com",
  "imagecdn.99acres.com",
  "static.99acres.com",
  "img.99acres.com",
  "images.99acres.com",
  "mediacdn.99acres.com",
  "magicbricks.com",
  "*.magicbricks.com",
  "img.magicbricks.com",
  "cdn.magicbricks.com",
  "housingcdn.com",
  "*.housingcdn.com",
  "is1-1.housingcdn.com",
  "is1-2.housingcdn.com",
  "is1-3.housingcdn.com",
  "is1-4.housingcdn.com",
  "lh3.googleusercontent.com",
  "*.googleusercontent.com",
  "images.unsplash.com",
  "dev-ebroker.thewrteam.in",
  "*.thewrteam.in",
  "ebroker.wrteam.me",
  "ebadmin.gograbe.in",
  "ebadmin.cc",
  "ebweb.cc",
  "*.amazonaws.com",
  "*.s3.amazonaws.com",
  "*.cloudfront.net",
  "*.r2.dev",
  "*.r2.cloudflarestorage.com",
  "*.digitaloceanspaces.com",
  "*.wasabisys.com",
  "*.backblazeb2.com",
  "*.contabostorage.com",
];

const isVercel = process.env.VERCEL === "1";
const isDev = process.env.NODE_ENV !== "production" || process.argv.some(arg => arg.includes("dev"));
const isStaticExport = process.env.NEXT_PUBLIC_SEO === "false" && !isDev;

const remotePatterns = [
  ...verifiedHttpsHosts.map((hostname) => ({
    protocol: "https",
    hostname,
    pathname: "/**",
  })),
];

// Local & development HTTP host patterns (excluded in production builds)
if (isDev) {
  remotePatterns.push(
    { protocol: "http", hostname: "localhost", pathname: "/**" },
    { protocol: "http", hostname: "127.0.0.1", pathname: "/**" },
    { protocol: "http", hostname: "ebadmin.cc", pathname: "/**" },
    { protocol: "http", hostname: "ebweb.cc", pathname: "/**" },
    { protocol: "http", hostname: "square29.in", pathname: "/**" },
    { protocol: "http", hostname: "*.square29.in", pathname: "/**" },
    { protocol: "http", hostname: "imagecdn.square29.in", pathname: "/**" }
  );
}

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

// Dynamically add custom media CNAME domain or storage endpoint if configured
const mediaEnvHosts = [
  process.env.NEXT_PUBLIC_IMG_URL,
  process.env.NEXT_PUBLIC_MEDIA_CNAME_DOMAIN,
  process.env.NEXT_PUBLIC_MEDIA_STORAGE_ENDPOINT,
  process.env.NEXT_PUBLIC_MINIO_ENDPOINT,
  process.env.NEXT_PUBLIC_S3_ENDPOINT,
];
for (const envHost of mediaEnvHosts) {
  const hostConfig = extractHostname(envHost);
  if (hostConfig && !remotePatterns.some((p) => p.hostname === hostConfig.hostname && p.protocol === hostConfig.protocol)) {
    remotePatterns.push({
      protocol: hostConfig.protocol,
      hostname: hostConfig.hostname,
      ...(hostConfig.port ? { port: hostConfig.port } : {}),
      pathname: "/**",
    });
  }
}

const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  compress: true,
  swcMinify: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "react-icons",
      "framer-motion",
      "date-fns",
      "recharts",
    ],
  },
  images: {
    remotePatterns,
    unoptimized: isStaticExport,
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
      source: "/:path*",
      headers: [
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "X-Frame-Options",
          value: "SAMEORIGIN",
        },
        {
          key: "Referrer-Policy",
          value: "strict-origin-when-cross-origin",
        },
        {
          key: "Permissions-Policy",
          value: "camera=(self), microphone=(self), geolocation=(self)",
        },
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains; preload",
        },
        {
          key: "Content-Security-Policy",
          value: "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'; upgrade-insecure-requests;",
        },
      ],
    },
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
} else if (process.env.NEXT_PUBLIC_API_URL) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL.trim().replace(/\/+$/, "").replace(/\/api$/, "");
  nextConfig.rewrites = async () => [
    {
      source: "/api/v1/:path*",
      destination: `${apiBase}/api/v1/:path*`,
    },
  ];
}

if (process.env.NEXT_OUTPUT_STANDALONE === "true" || process.env.VERCEL === "1") {
  nextConfig.output = "standalone";
  delete nextConfig.exportPathMap;
}

module.exports = nextConfig;
