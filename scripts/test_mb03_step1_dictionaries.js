const fs = require('fs');
const path = require('path');

console.log('=====================================================');
console.log('MB-03 STEP 1 — DICTIONARY ALIGNMENT VALIDATION SUITE');
console.log('=====================================================');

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

// 1. Files existence and valid JSON
const files = [
  { path: 'eBroker-Web/src/utils/en.json', expectedMinKeys: 2391, name: 'Web English (Authoritative)' },
  { path: 'eBroker-Web/src/utils/hi.json', expectedMinKeys: 2391, name: 'Web Hindi' },
  { path: 'eBroker-Web/src/utils/gu.json', expectedMinKeys: 2391, name: 'Web Gujarati' },
  { path: 'Ebroker-Admin/public/web_languages/en.json', expectedMinKeys: 2391, name: 'Admin Web English' },
  { path: 'Ebroker-Admin/public/web_languages/hi.json', expectedMinKeys: 2391, name: 'Admin Web Hindi' },
  { path: 'Ebroker-Admin/public/web_languages/gu.json', expectedMinKeys: 2391, name: 'Admin Web Gujarati' },
];

const loaded = {};

for (const f of files) {
  const fullPath = path.resolve(__dirname, '..', '..', f.path);
  assert(fs.existsSync(fullPath), `File exists: ${f.name} (${f.path})`);
  try {
    const raw = fs.readFileSync(fullPath, 'utf8');
    const parsed = JSON.parse(raw);
    loaded[f.path] = parsed;
    assert(typeof parsed === 'object' && parsed !== null, `Valid JSON: ${f.name}`);
    const keyCount = Object.keys(parsed).length;
    assert(keyCount >= f.expectedMinKeys, `Key count meets minimum expectation for ${f.name} (${keyCount} >= ${f.expectedMinKeys})`);
  } catch (err) {
    assert(false, `Failed to parse ${f.name}: ${err.message}`);
  }
}

const en = loaded['eBroker-Web/src/utils/en.json'];
const webHi = loaded['eBroker-Web/src/utils/hi.json'];
const webGu = loaded['eBroker-Web/src/utils/gu.json'];
const adminHi = loaded['Ebroker-Admin/public/web_languages/hi.json'];
const adminGu = loaded['Ebroker-Admin/public/web_languages/gu.json'];

// 2. Parity check against authoritative English
console.log('\n--- KEY PARITY CHECKS ---');
const enKeys = Object.keys(en);
for (const [name, dictionary] of Object.entries(loaded)) {
  const missing = enKeys.filter(key => !Object.hasOwn(dictionary, key));
  assert(missing.length === 0, `${name} has all English keys (${missing.length} missing)`);
}
for (const dictionary of [webHi, webGu]) {
  assert(Object.keys(dictionary).length === enKeys.length, 'Local dictionaries match the English key count');
}

let webHiMissing = 0, webGuMissing = 0, adminHiMissing = 0, adminGuMissing = 0;
let webHiEmpty = 0, webGuEmpty = 0, adminHiEmpty = 0, adminGuEmpty = 0;

for (const k of enKeys) {
  if (!webHi.hasOwnProperty(k)) webHiMissing++;
  else if (typeof webHi[k] !== 'string' || webHi[k].trim() === '') webHiEmpty++;

  if (!webGu.hasOwnProperty(k)) webGuMissing++;
  else if (typeof webGu[k] !== 'string' || webGu[k].trim() === '') webGuEmpty++;

  if (!adminHi.hasOwnProperty(k)) adminHiMissing++;
  else if (typeof adminHi[k] !== 'string' || adminHi[k].trim() === '') adminHiEmpty++;

  if (!adminGu.hasOwnProperty(k)) adminGuMissing++;
  else if (typeof adminGu[k] !== 'string' || adminGu[k].trim() === '') adminGuEmpty++;
}

assert(webHiMissing === 0, `eBroker-Web/src/utils/hi.json has 0 missing keys (${webHiMissing})`);
assert(webHiEmpty === 0, `eBroker-Web/src/utils/hi.json has 0 empty/whitespace values (${webHiEmpty})`);

assert(webGuMissing === 0, `eBroker-Web/src/utils/gu.json has 0 missing keys (${webGuMissing})`);
assert(webGuEmpty === 0, `eBroker-Web/src/utils/gu.json has 0 empty/whitespace values (${webGuEmpty})`);

assert(adminHiMissing === 0, `Ebroker-Admin/public/web_languages/hi.json has 0 missing web keys (${adminHiMissing})`);
assert(adminHiEmpty === 0, `Ebroker-Admin/public/web_languages/hi.json has 0 empty/whitespace values (${adminHiEmpty})`);

assert(adminGuMissing === 0, `Ebroker-Admin/public/web_languages/gu.json has 0 missing web keys (${adminGuMissing})`);
assert(adminGuEmpty === 0, `Ebroker-Admin/public/web_languages/gu.json has 0 empty/whitespace values (${adminGuEmpty})`);

// 3. Interpolation placeholders check
console.log('\n--- PLACEHOLDER INTEGRITY CHECKS ---');
const placeholderKeys = ['videoSizeTooLarge', 'videoUploadLimitsInfo'];
for (const k of placeholderKeys) {
  assert(webHi[k].includes('{{size}}'), `Web Hindi ${k} preserves {{size}}`);
  assert(webGu[k].includes('{{size}}'), `Web Gujarati ${k} preserves {{size}}`);
  assert(adminHi[k].includes('{{size}}'), `Admin Hindi ${k} preserves {{size}}`);
  assert(adminGu[k].includes('{{size}}'), `Admin Gujarati ${k} preserves {{size}}`);

  if (k === 'videoUploadLimitsInfo') {
    assert(webHi[k].includes('{{duration}}'), `Web Hindi ${k} preserves {{duration}}`);
    assert(webGu[k].includes('{{duration}}'), `Web Gujarati ${k} preserves {{duration}}`);
    assert(adminHi[k].includes('{{duration}}'), `Admin Hindi ${k} preserves {{duration}}`);
    assert(adminGu[k].includes('{{duration}}'), `Admin Gujarati ${k} preserves {{duration}}`);
  }
}

// 4. Custom feature coverage check
console.log('\n--- CUSTOM FEATURE COVERAGE CHECKS ---');
const featureSamples = {
  Stories: ['exploreStories', 'myStories', 'uploadStory', 'trimStory'],
  'Country/Currency': ['selectCountry', 'selectCurrency', 'currencyRequired', 'locationSnappedToCountry'],
  'Save-as-Draft': ['saveAsDraft', 'propertySavedAsDraft', 'projectSavedAsDraft'],
  'Agent Follow': ['follow', 'unfollow', 'followers', 'followings'],
  'Become Builder': ['becomeBuilder', 'builderVerification', 'applyForBuilder', 'powerUpYourProjects'],
  Watermarks: ['watermarkSettings', 'enableWatermark', 'singleWatermark', 'repeatedWatermark']
};

for (const [feat, keys] of Object.entries(featureSamples)) {
  for (const k of keys) {
    const hasHi = webHi[k] && webHi[k].length > 0;
    const hasGu = webGu[k] && webGu[k].length > 0;
    assert(hasHi && hasGu, `Feature [${feat}] key '${k}' present in both Hindi and Gujarati`);
  }
}

// 5. Authentic script checks
console.log('\n--- SCRIPT AUTHENTICITY CHECKS ---');
// Devanagari range: \u0900-\u097F
const devanagariRegex = /[\u0900-\u097F]/;
// Gujarati range: \u0A80-\u0AFF
const gujaratiRegex = /[\u0A80-\u0AFF]/;

let hiWithDevanagari = 0;
let guWithGujarati = 0;

for (const k of enKeys) {
  if (devanagariRegex.test(webHi[k])) hiWithDevanagari++;
  if (gujaratiRegex.test(webGu[k])) guWithGujarati++;
}

console.log(`Hindi entries containing Devanagari script: ${hiWithDevanagari} / ${enKeys.length}`);
console.log(`Gujarati entries containing Gujarati script: ${guWithGujarati} / ${enKeys.length}`);

assert(hiWithDevanagari > 1650, 'Over 97% of Hindi entries contain authentic Devanagari script');
assert(guWithGujarati > 1650, 'Over 97% of Gujarati entries contain authentic Gujarati script');

// 6. Domain vocabulary audit (no "ગુણધર્મ" for real estate properties)
console.log('\n--- DOMAIN TERMINOLOGY AUDIT ---');
let gunDharmaErrors = 0;
for (const [k, v] of Object.entries(webGu)) {
  if (v.includes('ગુણધર્મ')) gunDharmaErrors++;
}
assert(gunDharmaErrors === 0, `Gujarati dictionary contains 0 occurrences of inappropriate term 'ગુણધર્મ'`);

// No "गुण" as property in Hindi
let gunErrors = 0;
const testHiKeys = ['properties', 'allProperties', 'featuredProperties', 'propertiesFound'];
for (const k of testHiKeys) {
  if (webHi[k] === 'गुण' || webHi[k].includes('गुण ')) gunErrors++;
}
assert(gunErrors === 0, `Hindi dictionary does not mistranslate 'properties' as 'गुण'`);

console.log('=====================================================');
console.log(`TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED (TOTAL: ${totalTests})`);
console.log('=====================================================');

if (failedTests > 0) {
  process.exit(1);
}
