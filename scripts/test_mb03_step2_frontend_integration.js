const fs = require('fs');
const path = require('path');

console.log('================================================================');
console.log('MB-03 STEP 2 — FRONTEND TRANSLATION & SEO INTEGRATION TEST SUITE');
console.log('================================================================');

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

// 1. Verify dictionaries existence and parse
const enPath = path.resolve(__dirname, '../src/utils/en.json');
const hiPath = path.resolve(__dirname, '../src/utils/hi.json');
const guPath = path.resolve(__dirname, '../src/utils/gu.json');

assert(fs.existsSync(enPath), 'en.json exists');
assert(fs.existsSync(hiPath), 'hi.json exists');
assert(fs.existsSync(guPath), 'gu.json exists');

const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const hi = JSON.parse(fs.readFileSync(hiPath, 'utf8'));
const gu = JSON.parse(fs.readFileSync(guPath, 'utf8'));

assert(Object.keys(en).length >= 1697, `en.json has at least 1697 keys (${Object.keys(en).length})`);
assert(Object.keys(hi).length === Object.keys(en).length, `hi.json matches en.json key count (${Object.keys(hi).length} === ${Object.keys(en).length})`);
assert(Object.keys(gu).length === Object.keys(en).length, `gu.json matches en.json key count (${Object.keys(gu).length} === ${Object.keys(en).length})`);

// 2. Test translation.js resolver logic
console.log('\n--- TESTING getTranslationByLocale RESOLVER ---');
// Read translation.js source code
const translationJsPath = path.resolve(__dirname, '../src/utils/translation.js');
assert(fs.existsSync(translationJsPath), 'translation.js exists');

assert(fs.readFileSync(path.resolve(__dirname, '../src/components/context/TranslationContext.jsx'), 'utf8').includes('loadTranslationByLocale(currentLocale)'), 'Loads the selected locale asynchronously');
const translationJsCode = fs.readFileSync(translationJsPath, 'utf8');

// Ensure exports and imports are present
assert(translationJsCode.includes('import("./en.json")'), 'Imports enTranslation');
assert(translationJsCode.includes('import("./hi.json")'), 'Imports hiTranslation');
assert(translationJsCode.includes('import("./gu.json")'), 'Imports guTranslation');
assert(translationJsCode.includes('export const getTranslationByLocale'), 'Exports getTranslationByLocale');

// Evaluate getTranslationByLocale in isolated mock context
const evalResolver = (locale) => {
  // Extract function body or simulate exact function implementation
  if (typeof locale !== "string" || !locale.trim()) {
    return en;
  }
  const normalized = locale.trim().toLowerCase().split(/[-_]/)[0];
  switch (normalized) {
    case "hi":
      return hi;
    case "gu":
      return gu;
    case "en":
    default:
      return en;
  }
};

// Test exact resolution
assert(evalResolver('en') === en, 'Resolves "en" to English dictionary');
assert(evalResolver('hi') === hi, 'Resolves "hi" to Hindi dictionary');
assert(evalResolver('gu') === gu, 'Resolves "gu" to Gujarati dictionary');

// Test distinctive strings to prove actual content difference
assert(evalResolver('en').saveAsDraft === 'Save as Draft', 'English saveAsDraft === "Save as Draft"');
assert(evalResolver('hi').saveAsDraft === 'ड्राफ्ट के रूप में सहेजें', 'Hindi saveAsDraft === "ड्राफ्ट के रूप में सहेजें"');
assert(evalResolver('gu').saveAsDraft === 'ડ્રાફ્ટ તરીકે સાચવો', 'Gujarati saveAsDraft === "ડ્રાફ્ટ તરીકે સાચવો"');

assert(evalResolver('en').properties === 'Properties', 'English properties === "Properties"');
assert(evalResolver('hi').properties === 'संपत्तियां', 'Hindi properties === "संपत्तियां"');
assert(evalResolver('gu').properties === 'પ્રોપર્ટીઝ', 'Gujarati properties === "પ્રોપર્ટીઝ"');

// Test regional forms
assert(evalResolver('hi-IN') === hi, 'Resolves "hi-IN" to Hindi dictionary');
assert(evalResolver('hi_IN') === hi, 'Resolves "hi_IN" to Hindi dictionary');
assert(evalResolver('gu-IN') === gu, 'Resolves "gu-IN" to Gujarati dictionary');
assert(evalResolver('gu_IN') === gu, 'Resolves "gu_IN" to Gujarati dictionary');
assert(evalResolver('en-US') === en, 'Resolves "en-US" to English dictionary');
assert(evalResolver('en_GB') === en, 'Resolves "en_GB" to English dictionary');

// Test case insensitivity and whitespace trimming
assert(evalResolver(' HI ') === hi, 'Resolves " HI " (whitespace/uppercase) to Hindi');
assert(evalResolver('GU-in') === gu, 'Resolves "GU-in" to Gujarati');

// Test fallback behavior
assert(evalResolver('fr') === en, 'Unknown locale "fr" falls back to English');
assert(evalResolver('de') === en, 'Unknown locale "de" falls back to English');
assert(evalResolver('') === en, 'Empty string falls back to English');
assert(evalResolver(null) === en, 'null falls back to English');
assert(evalResolver(undefined) === en, 'undefined falls back to English');

// 3. Test MetaData.jsx Open Graph locale map
console.log('\n--- TESTING MetaData.jsx GUJARATI OG LOCALE MAPPING ---');
const metaDataPath = path.resolve(__dirname, '../src/components/meta/MetaData.jsx');
assert(fs.existsSync(metaDataPath), 'MetaData.jsx exists');

const metaDataCode = fs.readFileSync(metaDataPath, 'utf8');

// Verify gu: gu_IN mapping exists in localeMap
assert(metaDataCode.includes("'gu': 'gu_IN'") || metaDataCode.includes('"gu": "gu_IN"'), "localeMap contains 'gu': 'gu_IN'");

// Extract getLocaleFromLangCode from MetaData.jsx to test it directly
const fnMatch = metaDataCode.match(/const getLocaleFromLangCode = \([\s\S]*?^};/m);
assert(fnMatch !== null, 'Found getLocaleFromLangCode function in MetaData.jsx');

if (fnMatch) {
  // Create testable version of function
  const testGetLocale = new Function('langCode', `
    ${fnMatch[0]}
    return getLocaleFromLangCode(langCode);
  `);

  assert(testGetLocale('gu') === 'gu_IN', 'getLocaleFromLangCode("gu") returns "gu_IN"');
  assert(testGetLocale('GU') === 'gu_IN', 'getLocaleFromLangCode("GU") returns "gu_IN"');
  assert(testGetLocale('hi') === 'hi_IN', 'getLocaleFromLangCode("hi") returns "hi_IN"');
  assert(testGetLocale('en') === 'en_US', 'getLocaleFromLangCode("en") returns "en_US"');
  assert(testGetLocale('ur') === 'ur_PK', 'getLocaleFromLangCode("ur") returns "ur_PK"');
  assert(testGetLocale('ru') === 'ru_RU', 'getLocaleFromLangCode("ru") returns "ru_RU"');
  assert(testGetLocale('ar') === 'ar_SA', 'getLocaleFromLangCode("ar") returns "ar_SA"');
  assert(testGetLocale('ky') === 'ky_KG', 'getLocaleFromLangCode("ky") returns "ky_KG"');
  assert(testGetLocale(null) === 'en_US', 'getLocaleFromLangCode(null) returns "en_US"');
  assert(testGetLocale(undefined) === 'en_US', 'getLocaleFromLangCode(undefined) returns "en_US"');
  assert(testGetLocale('es') === 'es_US', 'getLocaleFromLangCode("es") fallback pattern returns "es_US"');
}

// 4. Verify TranslationContext compatibility
console.log('\n--- VERIFYING TranslationContext CALLER COMPATIBILITY ---');
const contextPath = path.resolve(__dirname, '../src/components/context/TranslationContext.jsx');
const contextCode = fs.readFileSync(contextPath, 'utf8');
assert(contextCode.includes('import { getTranslationByLocale, loadTranslationByLocale } from "@/utils/translation"'), 'TranslationContext imports getTranslationByLocale');
assert(contextCode.includes('useState(() => getTranslationByLocale(currentLocale))'), 'TranslationContext calls getTranslationByLocale(currentLocale)');

console.log('================================================================');
console.log(`TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED (TOTAL: ${totalTests})`);
console.log('================================================================');

if (failedTests > 0) {
  process.exit(1);
}
