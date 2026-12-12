/**
 * scripts/sitemap-generator.js
 *
 * Dual-purpose sitemap module:
 *
 *  1. CLI SCRIPT  → run directly with Node.js to write public/sitemap.xml
 *                   (used in CI / build pipelines for static hosting or SSG)
 *
 *  2. SSR HELPER  → exports `generateSitemapXml()` for pages/sitemap.xml.js
 *                   so the same logic serves dynamic SSR requests at /sitemap.xml
 *
 * API endpoints (from src/api/apiEndpoints.js):
 *   GET  web-settings        → data.web_favicon (logo), data.system_color (primary)
 *   GET  get-countries       → country list [{ id, name, code, ... }]
 *   GET  get-property-list   → property slugs & countries
 *   GET  get-projects        → project slugs & countries
 *   GET  get_articles        → article slugs
 *   GET  agent-list          → agent slugs
 *
 * Branding is injected as XML processing instructions so sitemap.xsl can
 * render the correct favicon and theme colour when a browser opens /sitemap.xml:
 *   <?web-favicon https://example.com/logo.png?>
 *   <?web-color   #0277fa?>
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { buildLocalizedPath } = require('../src/utils/buildLocalizedPath');

// dotenv is only needed when running as a CLI script (not inside Next.js)
try {
  require('dotenv').config();
} catch {
  // dotenv not installed — env vars supplied by Next.js runtime
}

// ---------------------------------------------------------------------------
// Environment helpers
// ---------------------------------------------------------------------------

const getApiBase = () => {
  const url = process.env.NEXT_PUBLIC_API_URL || '';
  const sub = process.env.NEXT_PUBLIC_END_POINT || '/api/';
  return `${url}${sub}`;
};

const getWebUrl = () =>
  (process.env.NEXT_PUBLIC_WEB_URL || '').replace(/\/$/, '');

// ---------------------------------------------------------------------------
// Environment validation (CLI only)
// ---------------------------------------------------------------------------

const validateEnvironment = () => {
  const required = [
    'NEXT_PUBLIC_WEB_URL',
    'NEXT_PUBLIC_API_URL',
    'NEXT_PUBLIC_END_POINT',
  ];
  const missing = required.filter((v) => !process.env[v]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  try {
    new URL(process.env.NEXT_PUBLIC_WEB_URL);
    new URL(process.env.NEXT_PUBLIC_API_URL);
  } catch (err) {
    throw new Error(`Invalid URL format in environment variables: ${err.message}`);
  }
};

// ---------------------------------------------------------------------------
// Country parser helper
// ---------------------------------------------------------------------------

const parseCountries = (countries = []) => {
  return (countries || [])
    .map((c) => {
      const slug = c.slug || '';
      return {
        name: c.name || slug,
        code: (c.code || '').trim().toLowerCase(),
        slug,
      };
    })
    .filter((c) => c.slug && c.slug !== 'all')
    .filter((c, idx, arr) => arr.findIndex((x) => x.slug === c.slug) === idx);
};

// ---------------------------------------------------------------------------
// Static routes configuration
// ---------------------------------------------------------------------------

const staticRoutes = [
  // Core pages - Highest priority (Country-scoped)
  { path: '/',                            priority: 1.0, changefreq: 'daily',   scoped: true },
  { path: '/properties/',                 priority: 0.9, changefreq: 'daily',   scoped: true },
  { path: '/projects/',                   priority: 0.9, changefreq: 'daily',   scoped: true },
  { path: '/search/',                     priority: 0.9, changefreq: 'daily',   scoped: true },

  // Secondary pages - High priority
  { path: '/projects/featured-projects/', priority: 0.8, changefreq: 'weekly',  scoped: true },
  { path: '/properties-on-map/',          priority: 0.8, changefreq: 'weekly',  scoped: true },
  { path: '/categories/',             priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/agents/',                 priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/articles/',               priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/property-intelligence/',  priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/marketplace/',            priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/home-services/',          priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/bank-auctions/',          priority: 0.8, changefreq: 'weekly',  scoped: false },
  { path: '/rera-verify/',            priority: 0.7, changefreq: 'weekly',  scoped: false },
  { path: '/rent-agreement/',         priority: 0.7, changefreq: 'monthly', scoped: false },
  { path: '/tax-tds/',                priority: 0.7, changefreq: 'monthly', scoped: false },
  { path: '/land-legal/',             priority: 0.7, changefreq: 'monthly', scoped: false },

  // Informational pages - Medium priority (Global: only generated for 'all')
  { path: '/about-us/',                   priority: 0.7, changefreq: 'monthly', scoped: false },
  { path: '/contact-us/',                 priority: 0.7, changefreq: 'monthly', scoped: false },
  { path: '/subscription-plan/',          priority: 0.7, changefreq: 'monthly', scoped: false },
  { path: '/faqs/',                       priority: 0.6, changefreq: 'monthly', scoped: false },

  // Legal pages - Lower priority
  { path: '/privacy-policy/',             priority: 0.5, changefreq: 'yearly',  scoped: false },
  { path: '/terms-and-conditions/',       priority: 0.5, changefreq: 'yearly',  scoped: false },
];

// ---------------------------------------------------------------------------
// URL formatting helpers
// ---------------------------------------------------------------------------

const encodeUrl = (url) => {
  try {
    const urlObj = new URL(url);
    urlObj.pathname = urlObj.pathname
      .split('/')
      .map((seg) => encodeURIComponent(decodeURIComponent(seg)))
      .join('/');
    return urlObj.toString();
  } catch {
    return encodeURI(url);
  }
};

const escapeXml = (url) =>
  url
    .replace(/&/g, '&amp;')
    .replace(/'/g, '&apos;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * Generates an array of XML <url> entries for a route across all supported languages,
 * with complete <xhtml:link rel="alternate" hreflang="..." /> and x-default annotations.
 *
 * Path shape comes from buildLocalizedPath, which omits the default language and the "all" country in both SSR and static mode:
 *      countrySlug === "all" & defaultLang -> bare route (e.g. /properties/)
 *      countrySlug === "all" & otherLang   -> /ar/properties/
 *      countrySlug !== "all" & defaultLang -> /india/properties/
 *      countrySlug !== "all" & otherLang   -> /ar/india/properties/
 *
 * Country-scoped URLs need a valid 2-letter region for hreflang (en-IN); without one the entry is emitted with no alternates instead of a bare language code that would clash with the "all" cluster.
 *
 * @param {Object} options
 * @param {string} options.route           - Route path (e.g. '/', '/properties/', '/property-details/slug/')
 * @param {string} options.countrySlug     - 'all' or specific country slug
 * @param {string} options.countryCode     - ISO 2-letter country code or null
 * @param {number} options.priority        - 0.0 – 1.0
 * @param {string} options.changefreq      - e.g. 'daily', 'weekly', 'monthly'
 * @param {Date|string} options.lastmod    - Modification date or null
 * @param {Array}  options.languages       - Array of { code } from web-settings
 * @param {string} options.defaultLangCode - Default language code (e.g. 'en')
 * @param {string} options.mode            - 'ssr' or 'static'
 * @param {string} options.baseUrl         - Public domain base URL
 * @returns {Array<string>} Array of <url>...</url> XML strings
 */
const generateUrlEntriesForRoute = ({
  route,
  countrySlug = 'all',
  countryCode = null,
  priority = 0.5,
  changefreq = 'weekly',
  lastmod = null,
  languages = [],
  defaultLangCode = 'en',
  mode = 'ssr',
  baseUrl = getWebUrl(),
}) => {
  const lastModified = lastmod ? new Date(lastmod).toISOString() : new Date().toISOString();
  const validPriority = Math.max(0.0, Math.min(1.0, priority)).toFixed(1);

  const uniqueLangs = (languages || [])
    .filter((l) => l && l.code && l.code.trim() !== '')
    .filter((l, i, arr) => arr.findIndex((x) => x.code === l.code) === i);

  if (uniqueLangs.length === 0) {
    uniqueLangs.push({ code: defaultLangCode });
  }

  const hasRegion = /^[a-z]{2}$/i.test(countryCode || '');
  const skipHreflang = countrySlug !== 'all' && !hasRegion;

  // Pre-calculate localized URLs and hreflang codes for all available languages
  const langUrls = uniqueLangs.map((lang) => {
    const localizedPath = buildLocalizedPath({
      href: route,
      lang: lang.code,
      countrySlug,
      defaultLang: defaultLangCode,
      mode,
    });
    const cleanPath = localizedPath.startsWith('/') ? localizedPath : `/${localizedPath}`;
    const fullUrl = `${baseUrl}${cleanPath}`;

    const hreflangCode = hasRegion && countrySlug !== 'all'
      ? `${lang.code}-${countryCode.toUpperCase()}`
      : lang.code;

    return {
      lang: lang.code,
      url: escapeXml(encodeUrl(fullUrl)),
      hreflangCode,
    };
  });

  // x-default points to default language version
  const xDefaultLocalized = buildLocalizedPath({
    href: route,
    lang: defaultLangCode,
    countrySlug,
    defaultLang: defaultLangCode,
    mode,
  });
  const xDefaultUrl = escapeXml(
    encodeUrl(`${baseUrl}${xDefaultLocalized.startsWith('/') ? xDefaultLocalized : `/${xDefaultLocalized}`}`)
  );

  const hreflangTags = skipHreflang
    ? ''
    : [
        ...langUrls.map((item) => `    <xhtml:link rel="alternate" hreflang="${item.hreflangCode}" href="${item.url}" />`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${xDefaultUrl}" />`,
      ].join('\n');

  return langUrls.map((item) => `  <url>
    <loc>${item.url}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${validPriority}</priority>${hreflangTags ? `\n${hreflangTags}` : ''}
  </url>`);
};

// ---------------------------------------------------------------------------
// API helpers
// ---------------------------------------------------------------------------

/**
 * Fetches all pages from a paginated GET endpoint.
 * Returns an empty array on any network error (non-fatal for SSR).
 */
const fetchAllPages = async (endpoint, params = {}, limit = 100) => {
  const allItems = [];
  let offset = 0;

  while (true) {
    try {
      const res = await axios.get(endpoint, {
        params: { ...params, limit, offset },
        timeout: 10000,
        // Mirror the X-Active-Role header axiosMiddleware.js sets for client requests; required by endpoints like get-property-list and agent-list.
        headers: { 'X-Active-Role': 'user' },
      });
      const data = res.data?.data ?? res.data;
      if (!Array.isArray(data) || data.length === 0) break;
      allItems.push(...data);
      if (data.length < limit) break;
      offset += limit;
    } catch (err) {
      console.error(`Error fetching ${endpoint} at offset ${offset}:`, err.message);
      break;
    }
  }

  return allItems;
};

/**
 * Fetches web-settings and countries.
 * Falls back to localeManifest.generated.json and safe defaults on error.
 */
const fetchSettings = async () => {
  let webFavicon = '';
  let webColor = '';
  let defaultLangCode = 'en';
  let languages = [];
  let countries = [];

  try {
    const res = await axios.get(`${getApiBase()}web-settings`, { timeout: 10000 });
    const data = res.data?.data ?? {};
    webFavicon = data.web_favicon || '';
    webColor = data.system_color || '';
    defaultLangCode = data.default_language || 'en';
    languages = data.languages || [];
  } catch (err) {
    console.error('Error fetching web-settings:', err.message);
  }

  try {
    const res = await axios.get(`${getApiBase()}get-countries`, { timeout: 10000 });
    const data = res.data?.data ?? res.data;
    if (Array.isArray(data)) {
      countries = data;
    }
  } catch (err) {
    console.error('Error fetching get-countries:', err.message);
  }

  // Fallback if countries or languages missing
  try {
    const manifestPath = path.join(__dirname, '..', 'src', 'lib', 'localeManifest.generated.json');
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if ((!countries || countries.length === 0) && Array.isArray(manifest.countrySlugs)) {
        countries = manifest.countrySlugs.map((slug) => ({
          name: slug,
          // The slug's first letters are not an ISO region, so leave it empty rather than emit an invalid hreflang
          code: '',
          slug,
        }));
      }
      if ((!languages || languages.length === 0) && Array.isArray(manifest.languageCodes)) {
        languages = manifest.languageCodes.map((code) => ({ code }));
      }
      if (!defaultLangCode && manifest.defaultLang) {
        defaultLangCode = manifest.defaultLang;
      }
    }
  } catch {
    // Ignore fallback failures
  }

  return {
    webFavicon,
    webColor,
    defaultLangCode,
    languages,
    countries,
  };
};

// ---------------------------------------------------------------------------
// Dynamic route configurations
// ---------------------------------------------------------------------------

/**
 * Builds the base64-encoded filters param required by get-property-list.
 * Uses Buffer (Node.js) — same logic as the client-side btoa() in apiRoutes.js.
 */
const buildPropertyFilters = () => {
  const filtersObject = {
    property_type: '',
    category_id: '',
    category_slug_id: '',
    parameters: [],
    nearby_places: [],
    location: {},
    price: {},
    posted_since: 0,
    search: '',
    flags: {},
  };
  return Buffer.from(JSON.stringify(filtersObject)).toString('base64');
};

const getDynamicRouteConfigs = () => [
  {
    name: 'Properties',
    route: '/property-details/[slug]/',
    apiEndpoint: `${getApiBase()}get-property-list`,
    // get-property-list requires an encoded `filters` param — without it the API returns 500
    extraParams: { filters: buildPropertyFilters() },
    pathExtractor: (item) => item?.slug_id,
    countryExtractor: (item) => item?.country,
    priority: 0.8,
    changefreq: 'weekly',
  },
  {
    name: 'Projects',
    route: '/project-details/[slug]/',
    apiEndpoint: `${getApiBase()}get-projects`,
    extraParams: {},
    pathExtractor: (item) => item?.slug_id,
    countryExtractor: (item) => item?.country,
    priority: 0.8,
    changefreq: 'weekly',
  },
  {
    name: 'Articles',
    route: '/article-details/[slug]/',
    apiEndpoint: `${getApiBase()}get_articles`,
    extraParams: {},
    pathExtractor: (item) => item?.slug_id,
    countryExtractor: () => null,
    priority: 0.7,
    changefreq: 'monthly',
  },
  {
    name: 'Agents',
    route: '/agent-details/[slug]/',
    apiEndpoint: `${getApiBase()}agent-list`,
    extraParams: {},
    // agent-list may return slug_id or unique_name depending on API version
    pathExtractor: (item) => item?.slug_id || item?.unique_name,
    countryExtractor: () => null,
    priority: 0.7,
    changefreq: 'monthly',
  },
];

/**
 * Fetches all dynamic routes from APIs.
 * @param {Array} parsedCountries - List of parsed country objects
 * @returns {Promise<Array<{path, countrySlug, countryCode, priority, changefreq, lastmod}>>}
 */
const fetchDynamicRoutes = async (parsedCountries = []) => {
  const allRoutes = [];

  for (const config of getDynamicRouteConfigs()) {
    try {
      console.log(`Fetching ${config.name}...`);
      const items = await fetchAllPages(config.apiEndpoint, config.extraParams);

      if (items.length === 0) {
        console.warn(`⚠️  No items found for ${config.name}`);
        continue;
      }

      items.forEach((item) => {
        const slug = config.pathExtractor(item);
        if (!slug) return;
        const fullPath = config.route.replace('[slug]', slug);
        const lastModified = item.updated_at
          ? new Date(item.updated_at)
          : item.created_at
          ? new Date(item.created_at)
          : new Date();

        let countrySlug = 'all';
        let countryCode = null;

        if (typeof config.countryExtractor === 'function') {
          const rawCountry = config.countryExtractor(item);
          if (rawCountry) {
            const matched = parsedCountries.find(
              (c) => c.slug === String(rawCountry) || c.name.toLowerCase() === String(rawCountry).toLowerCase()
            );
            if (matched) {
              countrySlug = matched.slug;
              countryCode = matched.code;
            }
          }
        }

        allRoutes.push({
          path: fullPath,
          countrySlug,
          countryCode,
          priority: config.priority,
          changefreq: config.changefreq,
          lastmod: lastModified,
        });
      });

      console.log(`✓ Added ${items.length} ${config.name}`);
    } catch (err) {
      console.error(`❌ Error fetching ${config.name}:`, err.message);
    }
  }

  // Fetch programmatic pSEO locality/city routes if available
  try {
    const pseoRes = await axios.get(`${getApiBase()}v1/seo/programmatic-routes`, { timeout: 10000 });
    const pseoRoutes = pseoRes?.data?.routes || pseoRes?.data?.data || [];
    if (Array.isArray(pseoRoutes)) {
      pseoRoutes.forEach((entry) => {
        const rawPath = typeof entry === 'string' ? entry : entry?.path || entry?.url;
        if (!rawPath || typeof rawPath !== 'string') return;
        const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
        const withSlash = normalizedPath.endsWith('/') ? normalizedPath : `${normalizedPath}/`;
        allRoutes.push({
          path: withSlash,
          countrySlug: 'all',
          countryCode: null,
          priority: 0.75,
          changefreq: 'weekly',
          lastmod: new Date(),
        });
      });
    }
  } catch (err) {
    console.warn('⚠️ Programmatic SEO routes unavailable for sitemap:', err.message);
  }

  return allRoutes;
};

// ---------------------------------------------------------------------------
// Core XML assembler — shared between CLI and SSR
// ---------------------------------------------------------------------------

/**
 * Generates the full sitemap XML string.
 *
 * @param {Object} options
 * @param {string} options.baseUrl         - Public base URL
 * @param {string} options.mode            - 'ssr' or 'static'
 * @param {string} options.webFavicon      - Favicon URL from web-settings
 * @param {string} options.webColor        - Primary hex color from web-settings
 * @param {string} options.defaultLangCode - Default language code
 * @param {Array}  options.languages       - Available language objects [{ code }]
 * @param {Array}  options.countries       - Available country objects [{ id, name, code, ... }]
 * @returns {Promise<string>} Complete XML string
 */
const generateSitemapXml = async ({
  baseUrl = getWebUrl(),
  mode = (process.env.NEXT_PUBLIC_SEO === 'false' ? 'static' : 'ssr'),
  webFavicon = '',
  webColor = '',
  defaultLangCode = 'en',
  languages = [],
  countries = [],
} = {}) => {
  const sitemapEntries = [];
  const parsedCountries = parseCountries(countries);

  // 1. Static routes
  staticRoutes.forEach(({ path: routePath, priority, changefreq, scoped }) => {
    // Global entry (countrySlug: 'all')
    const globalEntries = generateUrlEntriesForRoute({
      route: routePath,
      countrySlug: 'all',
      countryCode: null,
      priority,
      changefreq,
      lastmod: null,
      languages,
      defaultLangCode,
      mode,
      baseUrl,
    });
    sitemapEntries.push(...globalEntries);

    // Country-scoped entries
    if (scoped) {
      parsedCountries.forEach((country) => {
        const countryEntries = generateUrlEntriesForRoute({
          route: routePath,
          countrySlug: country.slug,
          countryCode: country.code,
          priority,
          changefreq,
          lastmod: null,
          languages,
          defaultLangCode,
          mode,
          baseUrl,
        });
        sitemapEntries.push(...countryEntries);
      });
    }
  });

  // 2. Dynamic routes
  const dynamicRoutes = await fetchDynamicRoutes(parsedCountries);
  dynamicRoutes.forEach(({ path: routePath, countrySlug, countryCode, priority, changefreq, lastmod }) => {
    const dynamicEntries = generateUrlEntriesForRoute({
      route: routePath,
      countrySlug,
      countryCode,
      priority,
      changefreq,
      lastmod,
      languages,
      defaultLangCode,
      mode,
      baseUrl,
    });
    sitemapEntries.push(...dynamicEntries);
  });

  // Branding processing instructions for sitemap.xsl
  const faviconPI = webFavicon ? `<?web-favicon ${webFavicon}?>` : '';
  const colorPI   = webColor   ? `<?web-color ${webColor}?>`     : '';

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
    faviconPI,
    colorPI,
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml"',
    '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
    '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9',
    '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    ...sitemapEntries,
    '</urlset>',
  ];

  return lines.filter(Boolean).join('\n');
};

// ---------------------------------------------------------------------------
// CLI entry point — writes public/sitemap.xml when run directly
// ---------------------------------------------------------------------------

const runCli = async () => {
  console.log('=================================');
  console.log('Starting Sitemap Generation');
  console.log('=================================\n');

  validateEnvironment();
  console.log('✓ Environment variables validated\n');

  console.log('Fetching website settings & countries...');
  const { webFavicon, webColor, defaultLangCode, languages, countries } = await fetchSettings();
  const mode = process.env.NEXT_PUBLIC_SEO === 'false' ? 'static' : 'ssr';
  const baseUrl = getWebUrl();

  console.log(`✓ Mode: ${mode}`);
  console.log(`✓ Base URL: ${baseUrl}`);
  console.log(`✓ Using default language: ${defaultLangCode}`);
  console.log(`✓ Available languages: ${(languages || []).map((l) => l.code).join(', ')}`);
  console.log(`✓ Available countries: ${(countries || []).map((c) => c.name || c.slug).join(', ')}`);
  if (webFavicon) console.log(`✓ Favicon: ${webFavicon}`);
  if (webColor)   console.log(`✓ Theme color: ${webColor}\n`);

  const xml = await generateSitemapXml({
    baseUrl,
    mode,
    webFavicon,
    webColor,
    defaultLangCode,
    languages,
    countries,
  });

  if (!fs.existsSync('public')) {
    fs.mkdirSync('public', { recursive: true });
  }

  fs.writeFileSync('public/sitemap.xml', xml);

  const stats = fs.statSync('public/sitemap.xml');
  const fileSizeKB = (stats.size / 1024).toFixed(2);
  const urlCount = (xml.match(/<url>/g) || []).length;

  console.log('=================================');
  console.log('✓ Sitemap Generation Complete');
  console.log('=================================');
  console.log(`Total URLs:   ${urlCount}`);
  console.log(`Languages:    ${(languages || []).length}`);
  console.log(`Countries:    ${(countries || []).length}`);
  console.log(`File size:    ${fileSizeKB} KB`);
  console.log(`Location:     public/sitemap.xml`);
  console.log(`XSL branding: ${webFavicon ? '✓ favicon' : '— no favicon'} | ${webColor ? '✓ color' : '— no color'}\n`);

  if (urlCount > 50000) {
    console.warn('⚠️  WARNING: Sitemap exceeds 50,000 URLs. Consider splitting into multiple sitemaps.');
  }
  if (stats.size > 50 * 1024 * 1024) {
    console.warn('⚠️  WARNING: Sitemap exceeds 50 MB. Consider compressing or splitting.');
  }
};

// Run CLI only when invoked directly (node scripts/sitemap-generator.js)
if (require.main === module) {
  runCli().catch((err) => {
    console.error('\n=================================');
    console.error('❌ Error generating sitemap');
    console.error('=================================');
    console.error(err.message);
    console.error('\nStack trace:', err.stack);
    process.exit(1);
  });
}

// ---------------------------------------------------------------------------
// Exports for use by pages/sitemap.xml.js (SSR)
// ---------------------------------------------------------------------------
module.exports = {
  generateSitemapXml,
  fetchSettings,
  generateUrlEntriesForRoute,
  parseCountries,
};
