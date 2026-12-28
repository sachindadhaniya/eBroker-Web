import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { getDefaultSchemaMarkup } from '@/utils/helperFunction';
import { store } from '@/redux/store';

// Maps language codes to Open Graph locale codes (e.g., hi_IN, ur_PK) so social platforms show the correct language; extendable as languages are added.
const getLocaleFromLangCode = (langCode) => {
  if (!langCode) return 'en_US';

  const langLower = langCode.toLowerCase();

  // Common locale mappings for Open Graph, following languageCode_COUNTRYCODE
  const localeMap = {
    'en': 'en_US',
    'hi': 'hi_IN',
    'gu': 'gu_IN',
    'ur': 'ur_PK',
    'ky': 'ky_KG',
    'ru': 'ru_RU',
    'ar': 'ar_SA'
    // Add more languages as needed - this is dynamic and can be extended
  };

  // If we have a mapping, use it
  if (localeMap[langLower]) {
    return localeMap[langLower];
  }

  // For unknown languages, default to langCode + '_US' so new languages work without hardcoding
  return `${langLower}_US`;
};

const MetaData = ({
  // Basic SEO
  title = process.env.NEXT_PUBLIC_META_TITLE,
  description = process.env.NEXT_PUBLIC_META_DESCRIPTION,
  keywords = process.env.NEXT_PUBLIC_META_KEYWORD,
  author = process.env.NEXT_PUBLIC_APPLICATION_NAME, // Using app name as author
  language = 'en',
  pageName = '',

  // Open Graph / Facebook - Using same as basic meta for consistency
  ogTitle = title,
  ogDescription = description,
  ogImage = '/favicon.ico', // Using favicon as default OG image
  ogUrl = process.env.NEXT_PUBLIC_SEO === "true" ? `${process.env.NEXT_PUBLIC_WEB_URL}${pageName}` : null,
  siteName = process.env.NEXT_PUBLIC_META_TITLE,

  // Twitter
  twitterCard = 'summary_large_image',
  twitterTitle = null, // Will default to translated title if not provided
  twitterDescription = null, // Will default to translated description if not provided
  twitterImage = null,
  twitterSite = `@${process.env.NEXT_PUBLIC_META_TITLE}`,
  twitterCreator = `@${process.env.NEXT_PUBLIC_META_TITLE}`,

  // Additional SEO
  canonicalUrl = null, // Will be constructed with language parameter
  robots = 'index, follow',
  themeColor = '#000000',

  // Structured Data
  structuredData = null,

  // PWA
  manifestUrl = '/manifest.json',
  appleTouchIcon = '/apple-touch-icon.png',
  favicon = null, // Custom favicon from SEO settings
}) => {
  // Router works on both client and server in Next.js
  const router = useRouter();

  // Detect language from the URL (?lang=) or the language prop, so social crawlers see the correct language
  const detectedLang = router?.query?.lang || language || 'en';
  const langCode = typeof detectedLang === 'string' ? detectedLang.toLowerCase() : 'en';

  // Open Graph locale tells social platforms what language the content is in
  const ogLocale = getLocaleFromLangCode(langCode);

  // Ensure all values are strings, not undefined/null, for proper SSR; favicon from props (server-side) or fallback to default
  const state = store.getState()?.WebSetting;
  const serverFavicon = state.data?.web_favicon;
  const webFavicon = serverFavicon || '/favicon.ico';

  // Ensure all string values are properly set (no undefined/null)
  const brand = process.env.NEXT_PUBLIC_APPLICATION_NAME || process.env.NEXT_PUBLIC_APP_NAME || 'Square29';
  const safeTitle = title || process.env.NEXT_PUBLIC_META_TITLE || brand;
  const safeDescription = description || process.env.NEXT_PUBLIC_META_DESCRIPTION || '';
  const safeKeywords = keywords || process.env.NEXT_PUBLIC_META_KEYWORD || '';
  const safeAuthor = author || brand;

  // For Open Graph/Twitter: use translated title/description if ogTitle/ogDescription aren't explicitly provided, so previews show translated content; explicit values (when they differ from title/description) still win.
  const safeOgTitle = ogTitle !== null ? (ogTitle || safeTitle) : safeTitle;
  const safeOgDescription = ogDescription !== null ? (ogDescription || safeDescription) : safeDescription;
  const safeOgImage = ogImage || '/favicon.ico';

  // Build URL with language parameter so shared links maintain the language context
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || '';
  let urlWithLang;
  if (ogUrl) {
    // If ogUrl is explicitly provided, use it as-is (it should already include lang param if needed)
    urlWithLang = ogUrl;
  } else {
    // Construct URL with language parameter, accounting for pageName already having query params
    const hasQueryParams = pageName && pageName.includes('?');
    const separator = hasQueryParams ? '&' : '?';
    urlWithLang = `${baseUrl}${pageName}${separator}lang=${langCode}`;
  }
  const safeOgUrl = urlWithLang;

  const safeSiteName = siteName || process.env.NEXT_PUBLIC_META_TITLE || brand;

  // Twitter tags mirror Open Graph tags (translated values) so previews stay consistent and in the correct language
  const safeTwitterTitle = twitterTitle !== null ? (twitterTitle || safeOgTitle) : safeOgTitle;
  const safeTwitterDescription = twitterDescription !== null ? (twitterDescription || safeOgDescription) : safeOgDescription;
  const safeTwitterImage = twitterImage || safeOgImage;

  // Canonical URL should strip default ?lang= and enforce trailingSlash: true consistency
  const languageState = store.getState()?.LanguageSettings;
  const defaultLang = (languageState?.default_language || 'en').toLowerCase();
  const availableLanguages = Array.isArray(languageState?.languages) ? languageState.languages : [];

  const normalizeSeoUrl = (rawUrl) => {
    if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
    try {
      const isAbsolute = /^https?:\/\//i.test(rawUrl);
      if (isAbsolute || baseUrl) {
        const parsed = isAbsolute ? new URL(rawUrl) : new URL(rawUrl, baseUrl);
        if (parsed.searchParams.get('lang')?.toLowerCase() === defaultLang) {
          parsed.searchParams.delete('lang');
        }
        if (
          parsed.pathname &&
          !parsed.pathname.endsWith('/') &&
          !/\.[a-z0-9]{2,5}$/i.test(parsed.pathname)
        ) {
          parsed.pathname = `${parsed.pathname}/`;
        }
        return baseUrl || isAbsolute ? parsed.toString() : `${parsed.pathname}${parsed.search}`;
      }

      const [pathPart, queryPart = ''] = rawUrl.split('?');
      const normalizedPath =
        pathPart && !pathPart.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(pathPart)
          ? `${pathPart}/`
          : pathPart;
      if (!queryPart) return normalizedPath;
      const params = new URLSearchParams(queryPart);
      if (params.get('lang')?.toLowerCase() === defaultLang) {
        params.delete('lang');
      }
      const qs = params.toString();
      return qs ? `${normalizedPath}?${qs}` : normalizedPath;
    } catch {
      return rawUrl;
    }
  };

  const safeCanonicalUrl = normalizeSeoUrl(canonicalUrl || safeOgUrl);

  const hreflangAlternates = React.useMemo(() => {
    if (!baseUrl || availableLanguages.length === 0) return [];
    try {
      const canonicalParsed = new URL(safeCanonicalUrl, baseUrl);
      const langCodes = availableLanguages
        .map((l) => (typeof l === 'string' ? l : l?.code)?.toLowerCase())
        .filter(Boolean);
      if (langCodes.length === 0) return [];

      const segments = canonicalParsed.pathname.split('/').filter(Boolean);
      const hasLangPrefix = segments.length > 0 && langCodes.includes(segments[0].toLowerCase());
      const basePath = hasLangPrefix ? `/${segments.slice(1).join('/')}` : canonicalParsed.pathname;
      const normalizedBasePath = basePath.endsWith('/') ? basePath : `${basePath}/`;

      const items = langCodes.map((code) => {
        const altUrl = new URL(canonicalParsed.toString());
        altUrl.searchParams.delete('lang');
        if (hasLangPrefix) {
          altUrl.pathname = code === defaultLang ? normalizedBasePath : `/${code}${normalizedBasePath}`;
        } else {
          altUrl.pathname = normalizedBasePath;
          if (code !== defaultLang) {
            altUrl.searchParams.set('lang', code);
          }
        }
        return { hrefLang: code, href: altUrl.toString() };
      });

      const defaultUrl = new URL(canonicalParsed.toString());
      defaultUrl.searchParams.delete('lang');
      defaultUrl.pathname = normalizedBasePath;
      items.push({ hrefLang: 'x-default', href: defaultUrl.toString() });
      return items;
    } catch {
      return [];
    }
  }, [baseUrl, availableLanguages, safeCanonicalUrl, defaultLang]);

  // Parse structured data if it's a string, handling both server-side (object) and client-side (string) cases
  let parsedStructuredData = structuredData;
  if (typeof structuredData === 'string') {
    const trimmedStructuredData = structuredData.trim();
    const looksLikeJson = trimmedStructuredData.startsWith('{') || trimmedStructuredData.startsWith('[');
    if (looksLikeJson) {
      try {
        parsedStructuredData = JSON.parse(trimmedStructuredData);
      } catch (error) {
        console.error('Error parsing structured data:', error);
        parsedStructuredData = getDefaultSchemaMarkup();
      }
    } else {
      // API sometimes sends non-JSON placeholder strings (e.g. "test") in schema_markup; skip parsing and fall back silently
      parsedStructuredData = getDefaultSchemaMarkup();
    }
  }

  return (
    <Head>
      {/* Basic SEO - Always render with safe values for SSR */}
      <title>{safeTitle}</title>
      <meta name="description" content={safeDescription} />
      <meta name="keywords" content={safeKeywords} />
      <meta name="author" content={safeAuthor} />
      <meta name="robots" content={robots} />
      <meta name="language" content={language} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={safeOgTitle} />
      <meta property="og:description" content={safeOgDescription} />
      <meta property="og:image" content={safeOgImage} />
      <meta property="og:url" content={safeOgUrl} />
      <meta property="og:site_name" content={safeSiteName} />
      {/* Dynamic locale based on detected language - ensures social media shows correct language */}
      <meta property="og:locale" content={ogLocale} />

      {/* Twitter */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={safeTwitterTitle} />
      <meta name="twitter:description" content={safeTwitterDescription} />
      <meta name="twitter:image" content={safeTwitterImage} />
      <meta name="twitter:site" content={twitterSite} />
      <meta name="twitter:creator" content={twitterCreator} />

      {/* Canonical URL */}
      <link rel="canonical" href={safeCanonicalUrl} />

      {/* Hreflang Alternates */}
      {hreflangAlternates.map((alt) => (
        <link
          key={`hreflang-${alt.hrefLang}`}
          rel="alternate"
          hrefLang={alt.hrefLang}
          href={alt.href}
        />
      ))}

      {/* Theme Color */}
      <meta name="theme-color" content={themeColor} />

      {/* PWA */}
      <link rel="manifest" href={manifestUrl} />
      <link rel="apple-touch-icon" href={appleTouchIcon} />
      <link rel="icon" href={webFavicon} />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content={safeTitle} />
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />

      {/* Structured Data */}
      {parsedStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(parsedStructuredData).replace(/</g, "\\u003c") }}
          key="structured-data"
        />
      )}
    </Head>
  );
};

export default MetaData;
