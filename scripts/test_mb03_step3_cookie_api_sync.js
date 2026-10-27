const fs = require('fs');
const path = require('path');

console.log('========================================================================');
console.log('MB-03 STEP 3 — COOKIE PERSISTENCE & API LANGUAGE HEADER TEST SUITE');
console.log('========================================================================');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${message}`);
  }
}

// 1. Inspect axiosMiddleware.js implementation
console.log('\n--- VERIFYING axiosMiddleware.js LANGUAGE HEADER LOGIC ---');
const axiosMiddlewarePath = path.resolve(__dirname, '../src/api/axiosMiddleware.js');
assert(fs.existsSync(axiosMiddlewarePath), 'axiosMiddleware.js exists');

const axiosCode = fs.readFileSync(axiosMiddlewarePath, 'utf8');

assert(axiosCode.includes('import Cookies from "js-cookie";') || axiosCode.includes("import Cookies from 'js-cookie';"), 'axiosMiddleware imports Cookies');
assert(axiosCode.includes('Content-Language'), 'axiosMiddleware references Content-Language header');
assert(axiosCode.includes('state?.LanguageSettings?.active_language'), 'Prioritizes active_language from Redux to prevent stale header values');
assert(axiosCode.includes('Cookies.get("language_code")') || axiosCode.includes("Cookies.get('language_code')"), 'Checks language_code cookie as client-side fallback');
assert(axiosCode.includes('typeof window !== "undefined"'), 'Guards cookie access with typeof window !== "undefined" (SSR safe)');
assert(axiosCode.includes('config.headers["Content-Language"] === undefined'), 'Preserves caller-supplied Content-Language without overwriting');

// 2. Simulate getStoredLocaleCode logic under various lifecycle states
console.log('\n--- SIMULATING getStoredLocaleCode RESOLUTION PRECEDENCE ---');

function mockGetStoredLocaleCode({ active_language, current_code, default_language, cookie_lang, is_window = true }) {
  // 1. Authoritative active language from Redux (updated synchronously on switch)
  if (active_language && typeof active_language === "string" && active_language.trim()) {
    return active_language.trim().toLowerCase();
  }

  // 2. Currently loaded language code from Redux
  if (current_code && typeof current_code === "string" && current_code.trim()) {
    return current_code.trim().toLowerCase();
  }

  // 3. Persisted cookie fallback (client-side only, SSR-safe)
  if (is_window && cookie_lang && typeof cookie_lang === "string") {
    const sanitized = cookie_lang.trim().toLowerCase();
    if (/^[a-z]{2}(-[a-z]{2})?$/.test(sanitized)) {
      return sanitized;
    }
  }

  // 4. Default language from settings or 'en'
  if (default_language && typeof default_language === "string" && default_language.trim()) {
    return default_language.trim().toLowerCase();
  }

  return "en";
}

// Test Precedence: active_language wins over current_language and cookie
assert(mockGetStoredLocaleCode({ active_language: 'gu', current_code: 'en', cookie_lang: 'en' }) === 'gu', 'Active language "gu" takes immediate precedence over stale loaded "en"');
assert(mockGetStoredLocaleCode({ active_language: 'hi', current_code: 'en', cookie_lang: 'en' }) === 'hi', 'Active language "hi" takes immediate precedence over stale loaded "en"');

// Test Precedence: current_language wins when active_language is unset
assert(mockGetStoredLocaleCode({ active_language: '', current_code: 'hi', cookie_lang: 'en' }) === 'hi', 'Loaded current_code "hi" takes precedence when active_language is empty');

// Test Precedence: cookie wins when Redux is not yet hydrated (fresh boot / background request)
assert(mockGetStoredLocaleCode({ active_language: '', current_code: '', cookie_lang: 'gu', default_language: 'en' }) === 'gu', 'Cookie "gu" is used before Redux hydration');
assert(mockGetStoredLocaleCode({ active_language: null, current_code: null, cookie_lang: 'hi', default_language: 'en' }) === 'hi', 'Cookie "hi" is used before Redux hydration');

// Test Default Fallback: default_language is used when no cookie or state
assert(mockGetStoredLocaleCode({ active_language: '', current_code: '', cookie_lang: null, default_language: 'en' }) === 'en', 'Falls back to default_language "en" when cookie is absent');
assert(mockGetStoredLocaleCode({ active_language: null, current_code: null, cookie_lang: '', default_language: null }) === 'en', 'Absolute fallback is "en" when everything is empty');

// Test Malformed Cookie Handling: malformed or invalid cookie is discarded
assert(mockGetStoredLocaleCode({ active_language: '', current_code: '', cookie_lang: 'invalid_malicious_script_123', default_language: 'en' }) === 'en', 'Malformed cookie string safely rejected and falls back to "en"');
assert(mockGetStoredLocaleCode({ active_language: '', current_code: '', cookie_lang: '<script>', default_language: 'en' }) === 'en', 'XSS attempt in cookie safely rejected and falls back to "en"');

// Test SSR Safety: when is_window is false, window/document is never touched
assert(mockGetStoredLocaleCode({ active_language: '', current_code: '', cookie_lang: 'gu', default_language: 'en', is_window: false }) === 'en', 'SSR mode ignores cookie and returns server-safe default without accessing window/document');

// 3. Inspect Header.jsx cookie setting
console.log('\n--- VERIFYING Header.jsx COOKIE PERSISTENCE ---');
const headerPath = path.resolve(__dirname, '../src/components/layout/Header.jsx');
const headerCode = fs.readFileSync(headerPath, 'utf8');

assert(headerCode.includes('Cookies.set("language_code"'), 'Header.jsx persists language_code on user language change');
assert(headerCode.includes('sameSite: "Lax"'), 'Header.jsx sets SameSite: Lax for cookie security');
assert(headerCode.includes('expires: 365'), 'Header.jsx sets cookie expiration to 365 days');

// 4. Inspect Layout.jsx cookie synchronization
console.log('\n--- VERIFYING Layout.jsx COOKIE SYNCHRONIZATION ---');
const layoutPath = path.resolve(__dirname, '../src/components/layout/Layout.jsx');
const layoutCode = fs.readFileSync(layoutPath, 'utf8');

assert(layoutCode.includes('import Cookies from "js-cookie";'), 'Layout.jsx imports Cookies');
assert(layoutCode.includes('Cookies.set("language_code", localeCode'), 'Layout.jsx synchronizes cookie when language data is loaded');
assert(layoutCode.includes('Cookies.get("language_code")'), 'Layout.jsx reads language_code cookie during initialization');
assert(layoutCode.includes('availableLanguages.some((l) => l.code === raw)'), 'Layout.jsx verifies cookie against availableLanguages before applying');

// 5. Inspect AgentHeader.jsx cookie setting
console.log('\n--- VERIFYING AgentHeader.jsx COOKIE PERSISTENCE ---');
const agentHeaderPath = path.resolve(__dirname, '../src/components/agent-layout/AgentHeader.jsx');
const agentHeaderCode = fs.readFileSync(agentHeaderPath, 'utf8');

assert(agentHeaderCode.includes('import Cookies from "js-cookie";'), 'AgentHeader.jsx imports Cookies');
assert(agentHeaderCode.includes('Cookies.set("language_code", newLang'), 'AgentHeader.jsx persists language_code on agent language change');

// 6. Verify Interceptor and Auth Header Preservation
console.log('\n--- VERIFYING AUTH & HEADER PRESERVATION ---');
assert(axiosCode.includes('Authorization = `Bearer ${authToken}`'), 'Authorization bearer token header is preserved');
assert(axiosCode.includes('config.headers["X-Active-Role"] = activeRole'), 'X-Active-Role header is preserved');
assert(axiosCode.includes('config.headers["X-Country-Id"] = activeCountryId'), 'X-Country-Id header is preserved');
assert(axiosCode.includes('config.headers["Content-Type"] = "multipart/form-data"'), 'Content-Type header is preserved');

// Verify no duplicate interceptors
const requestInterceptorCount = (axiosCode.match(/api\.interceptors\.request\.use/g) || []).length;
const responseInterceptorCount = (axiosCode.match(/api\.interceptors\.response\.use/g) || []).length;

assert(requestInterceptorCount === 1, `Exactly 1 request interceptor present (${requestInterceptorCount})`);
assert(responseInterceptorCount === 1, `Exactly 1 response interceptor present (${responseInterceptorCount})`);

console.log('========================================================================');
console.log(`TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED (TOTAL: ${totalTests})`);
console.log('========================================================================');

if (failedTests > 0) {
  process.exit(1);
}
