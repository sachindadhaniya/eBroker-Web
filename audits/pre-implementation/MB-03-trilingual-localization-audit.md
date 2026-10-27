# PRE-IMPLEMENTATION AUDIT REPORT — MB-03
## Trilingual Localization Architecture & Inventory (Gujarati, Hindi & English)

**Auditor:** Lead Software Architect & Technical Auditor (Square29 / eBroker)  
**Date:** October 2026  
**Status:** **AUDIT COMPLETE — PENDING USER AUTHORIZATION**  
**Task Identifier:** MB-03 (Post-W06 Backlog)  
**Priority:** P1 (High)  
**Workspace Root:** `D:\Project\real estate\code\mymodified`  
**Primary Repositories Inspected:**
- `eBroker-Web` (customized Next.js frontend)
- `Ebroker-Admin` (Laravel backend and admin portal)
- `ebroker-app-code` (Flutter reference app, read-only inspection)
- `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0` (official reference frontend, read-only inspection)

---

## 1. Authoritative Task Scope & Source Files Reviewed

### Authoritative Backlog Definition (from `06-prioritized-backlog.md:62-79`)
- **Objective:** Enable full trilingual localization across web and admin portals to serve Western Indian buyers, sellers, and builders (Gujarati, Hindi, English).
- **Target Files Specified in Backlog:**
  - `Ebroker-Admin/resources/lang/gu.json` (New)
  - `eBroker-Web/src/utils/gu.json` (New)
  - `eBroker-Web/src/utils/hi.json` (Ported from Admin / Completed)
  - `eBroker-Web/src/utils/translation.js` (Dynamic multi-locale bundler)
  - `eBroker-Web/src/components/layout/Header.jsx` & `MobileMenu.jsx` (Language switcher)
- **Stated Acceptance Criteria:**
  1. Comprehensive Gujarati dictionary `gu.json` created covering all keys.
  2. `translation.js` dynamic loader supports `en`, `hi`, and `gu`.
  3. Language selector in Header allows switching between English (English), Hindi (हिन्दी), and Gujarati (ગુજરાતી).
  4. Active language persists in cookies (`language_code`) and updates API query headers.

### Source Files Reviewed During Audit
- **Frontend Core:**
  - `eBroker-Web/src/utils/en.json` (canonical baseline dictionary)
  - `eBroker-Web/src/utils/translation.js` (locale resolver)
  - `eBroker-Web/src/components/context/TranslationContext.jsx` (React context provider & `t()` hook)
  - `eBroker-Web/src/redux/slices/languageSlice.js` (Redux language state)
  - `eBroker-Web/src/components/layout/Layout.jsx` (root layout, URL query parser, and language fetch effect)
  - `eBroker-Web/src/components/layout/Header.jsx` & `MobileMenu.jsx` (desktop/mobile language dropdowns)
  - `eBroker-Web/src/api/axiosMiddleware.js` (`Content-Language` header interceptor)
  - `eBroker-Web/src/api/apiRoutes.js` (`getLanguageData` API wrapper)
  - `eBroker-Web/src/components/meta/MetaData.jsx` (OpenGraph and HTML language tag mapper)
  - `eBroker-Web/src/hooks/useSSRSafeIsRTL.js` (RTL detection hook)
  - `eBroker-Web/src/utils/helperFunction.js` (`formatPriceAbbreviated`, `getShortTimeAgo`, date/number helpers)
- **Backend Core:**
  - `Ebroker-Admin/app/Http/Controllers/Api/SettingsApiController.php` (`get_languages`, `getWebSettings`)
  - `Ebroker-Admin/app/Http/Controllers/LanguageController.php` (Admin panel language CRUD and JSON file handlers)
  - `Ebroker-Admin/app/Http/Middleware/ApiLocalizationMiddleware.php` (`Content-Language` middleware)
  - `Ebroker-Admin/app/Services/HelperService.php` (`getActiveLanguages()`)
  - `Ebroker-Admin/app/Models/Language.php` (Eloquent language model)
  - `Ebroker-Admin/database/migrations/2023_03_18_034855_create_languages_table.php` (DB schema)
  - `Ebroker-Admin/public/web_languages/` (`en.json`, `en-new.json`, `hi.json`, `ru.json`)
  - `Ebroker-Admin/public/languages/` (`en.json`, `hi.json`, `ru.json`)
  - `Ebroker-Admin/resources/lang/` (`en.json`, `hi.json`, `fr.json`, `ru.json`)
- **Flutter & Reference App:**
  - `ebroker-app-code/assets/languages/template.json`
  - `ebroker-app-code/lib/utils/api.dart`
  - `updated_original/eBroker-Web-v1.8.0/src/utils/en.json` & `translation.js`

---

## 2. Executive Summary

1. **Current Broken State:** While the application was designed with dual-layer localization (remote API language fetching into Redux + local fallback in `translation.js`), **trilingual support is currently completely non-functional**:
   - `eBroker-Web/src/utils/translation.js` hardcodes an import of `en.json` only, returning English for any requested locale.
   - Neither `hi.json` nor `gu.json` exists in `eBroker-Web/src/utils/`.
   - `gu.json` (Gujarati) **does not exist anywhere** in the entire workspace (0 keys across Web, Admin, and Flutter).
   - In `Ebroker-Admin`, the database table `languages` contains **only 1 record**: English (`en`). Neither Hindi (`hi`) nor Gujarati (`gu`) is registered.
   - Because `languages` has only English, `getWebSettings()` only returns `en`. The language dropdown chevron in `Header.jsx` and `MobileMenu.jsx` is suppressed (`languages?.length > 1`), locking the user into English.
   - If a user manually accesses `/?lang=hi` or `/?lang=gu`, `Layout.jsx:284` detects that the language code is not in `availableLanguages`, forces `shouldUpdateUrl = true; langToUse = "en";`, and **forcibly rewrites the URL back to `?lang=en`**!
2. **Translation Key Volume:**
   - Canonical web frontend dictionary (`src/utils/en.json`): **1,697 keys** (92.6 KB).
   - Admin web Hindi file (`Ebroker-Admin/public/web_languages/hi.json`): **1,354 keys** (124 KB).
   - Key parity gap: **351 keys** present in `src/utils/en.json` are missing from Hindi (representing custom features: Stories, Country/Currency, Drafts, Agent Follow, Become Builder, Watermarks).
   - Gujarati (`gu`): Complete gap of **1,697 keys**.
3. **Architecture Strengths:**
   - Over **95%** of user-visible strings across Next.js components are already wrapped with `t("key")`.
   - Backend `ApiLocalizationMiddleware` is already active in Kernel `api` group and responds to `Content-Language`.
   - Price formatting is already localized to Indian numbering (`Cr` / `L`) via ICU-independent compact formatting.
   - RTL handling is already safely abstracted; both Gujarati and Hindi are correctly LTR (`rtl: 0`).

---

## 3. Current Localization Architecture & Verified Runtime Behavior

### A. Dual-Layer Translation Hierarchy
The frontend implements a two-tier translation resolution mechanism in `TranslationContext.jsx`:
1. **Tier 1 (Redux Remote State):** `translations = state.LanguageSettings?.current_language?.file_name`.
   - Populated at runtime when `Layout.jsx` calls `api.getLanguageData({ language_code, web_language_file: 1 })`.
   - Backend reads from `public/web_languages/{language_code}.json`.
2. **Tier 2 (Synchronous Local Bundled Fallback):** `localTranslations = getTranslationByLocale(currentLocale)`.
   - Invoked during SSR, before network response, or when Tier 1 lacks a specific key.
   - `src/utils/translation.js` currently maps all locales to `enTranslation`.
3. **Tier 3 (Terminal Fallback):** Returns the raw string key `label`.

### B. Language Selection & URL Synchronization Lifecycle
1. On initial load, `Layout.jsx` calls `getWebSetting()` which returns `data.languages` and `data.default_language`.
2. `Layout.jsx` inspects `router.query.lang`.
3. If `lang` is valid and matches an active language in `availableLanguages`, it triggers `fetchLanguageData(lang)`.
4. `Header.jsx:handleLanguageChange(newLang)` updates URL query `?lang=newLang` shallowly.
5. **Defect:** No cookie (`language_code`) is set. When the user navigates to a new page or opens a new tab without `?lang=...`, language reverts to default (`en`).

### C. Backend API Localization
1. `axiosMiddleware.js:52` sends `Content-Language: localeCode` based on `state.LanguageSettings.current_language.code`.
2. `ApiLocalizationMiddleware.php:25` intercepts `Content-Language` and calls `app()->setLocale($localization)`.
3. Translatable models (Categories, Facilities, Articles, Settings) query `translations` table matching `language_id`.

---

## 4. Existing Locale Files & Measured Translation Coverage

### Comprehensive File & Key Inventory
| Surface / Location | Locale | File Path | Status | Key Count | Size (Bytes) | Notes |
|---|---|---|---|---|---|---|
| **Web Frontend (Custom)** | `en` | `eBroker-Web/src/utils/en.json` | **EXISTS** | **1,697** | 92,602 | Canonical dictionary for customized marketplace |
| **Web Frontend (Custom)** | `hi` | `eBroker-Web/src/utils/hi.json` | **MISSING** | 0 | 0 | Must be created |
| **Web Frontend (Custom)** | `gu` | `eBroker-Web/src/utils/gu.json` | **MISSING** | 0 | 0 | Must be created |
| **Web Reference (1.8.0)** | `en` | `updated_original/.../src/utils/en.json` | **EXISTS** | 1,592 | 83,909 | Baseline official vendor frontend |
| **Admin Public Web** | `en` | `Ebroker-Admin/public/web_languages/en.json` | **EXISTS** | 1,592 | 83,759 | Matches vendor baseline |
| **Admin Public Web** | `hi` | `Ebroker-Admin/public/web_languages/hi.json` | **EXISTS** | 1,354 | 124,031 | Missing 351 custom feature keys |
| **Admin Public Web** | `gu` | `Ebroker-Admin/public/web_languages/gu.json` | **MISSING** | 0 | 0 | Must be created |
| **Admin Public Web** | `ru` | `Ebroker-Admin/public/web_languages/ru.json` | **EXISTS** | 1,059 | 105,959 | Pre-existing Russian dictionary |
| **Admin App (Mobile)** | `en` | `Ebroker-Admin/public/languages/en.json` | **EXISTS** | 1,178 | 56,615 | Mobile app baseline |
| **Admin App (Mobile)** | `hi` | `Ebroker-Admin/public/languages/hi.json` | **EXISTS** | 905 | 75,559 | Mobile app Hindi |
| **Admin App (Mobile)** | `gu` | `Ebroker-Admin/public/languages/gu.json` | **MISSING** | 0 | 0 | Not present |
| **Admin Resources (Blade)** | `en` | `Ebroker-Admin/resources/lang/en.json` | **EXISTS** | 2,711 | 161,034 | Server-side admin strings |
| **Admin Resources (Blade)** | `hi` | `Ebroker-Admin/resources/lang/hi.json` | **EXISTS** | 1,964 | 189,560 | Server-side admin Hindi |
| **Admin Resources (Blade)** | `gu` | `Ebroker-Admin/resources/lang/gu.json` | **MISSING** | 0 | 0 | Server-side admin Gujarati |
| **Flutter App Assets** | template | `ebroker-app-code/assets/languages/template.json` | **EXISTS** | 1,135 | 54,346 | Template for mobile app |

---

## 5. Detailed Translation Key Gap Analysis

### A. Comparison: `src/utils/en.json` vs `public/web_languages/hi.json`
- **Total keys in `src/utils/en.json`:** 1,697
- **Total keys in `public/web_languages/hi.json`:** 1,354
- **Shared/Common keys:** 1,345 (79.2% coverage)
- **Missing keys in Hindi:** **351 keys** (20.8% missing)

### B. Functional Breakdown of Missing Hindi Keys (351 Keys)
1. **Stories Subsystem (Milestone W05A / W06B):**
   - `uploadStory`, `myStories`, `deleteStory`, `storyView`, `viewCount`, `expiresIn`, `videoPlaybackError`, `videoPlaybackErrorDesc`, `skipToNext`, `storyUploadSuccess`, `storyDeleteConfirm`, etc.
2. **Country & Multi-Currency System (Milestone W05B):**
   - `selectCountry`, `listInCountry`, `pleaseSelectCountry`, `locationSnappedToCountry`, `currency`, `selectCurrency`, `currencyRequired`, `listInCountryDesc`, `allCountries`, `changeCountry`, etc.
3. **Save-as-Draft & Listing Activation (Milestone W05D):**
   - `activateProperty`, `activateProject`, `completeDraftToActivate`, `draftSavedSuccessfully`, `resumeDraft`, `draftNotice`, etc.
4. **Agent Follow & Privacy (Milestone W05C / W06D):**
   - `follow`, `following`, `followers`, `unfollow`, `agentFollowers`, `agentFollowSuccess`, `agentUnfollowSuccess`, `maskedEmailNotice`, etc.
5. **Become Builder Onboarding (Milestone MB-01):**
   - `becomeAnBuilder`, `becomeAnBuilderDescription`, `powerUpYourProjects`, `builderFormApprovedMessage`, `builderFormPendingMessage`, `builderFormRejectedMessage`, `reapplyBuilderForm`, `verifySuccessTitleBuilder`, etc.
6. **Agent Watermark Management (Milestone W07):**
   - `watermarkSettings`, `watermarkImage`, `watermarkPosition`, `watermarkOpacity`, `watermarkSize`, `applyWatermarkToListings`, etc.
7. **Discovery, UI & Filter Enhancements:**
   - `propertiesByCities`, `perfectForGettingStarted`, `foreverFree`, `priceOnRequest`, `perMonth`, `selectedPlan`, `contactBroker`, `verifiedAgent`, etc.

### C. Gujarati (`gu`) Coverage Gap
- **Total keys in `src/utils/en.json`:** 1,697
- **Existing keys in Gujarati:** **0 keys** (100% missing)
- **Required Action:** Author a complete, authentic Gujarati dictionary `gu.json` matching all 1,697 keys in Gujarati script (ગુજરાતી લિપિ).

---

## 6. Hardcoded User-Visible String Audit

A static AST audit across all 148 Next.js component files in `eBroker-Web/src/components` identified:
- **Total Potential Hardcoded String Instances:** **87 instances**
- **Breakdown by Type:**
  - `aria-label`: 65 instances (e.g. `aria-label="Close"`, `aria-label="Add time slot"`, `aria-label="Select start time"`, `aria-label="Remove time slot"` in appointment modals).
  - `placeholder`: 12 instances (e.g. `placeholder="Select start time"`, `placeholder="Select end time"` in `DaySchedule.jsx`).
  - Literal `jsx-text`: 10 instances (e.g. `<button>Close</button>` in `ChangeStatusModal.jsx`).
- **Conclusion:** **Over 95% of user-visible text is already correctly bound to `t("key")`.** The UI architecture is exceptionally well-prepared for trilingual localization; once `hi.json` and `gu.json` are wired into `translation.js` and Redux, the application will immediately display translated text across almost all screens.

---

## 7. Cross-Application Dependencies & Compatibility Constraints

1. **Database `languages` Table Synchronization:**
   - `Ebroker-Admin` database must register Hindi and Gujarati in `languages`:
     - `{ name: 'Hindi', code: 'hi', file_name: 'hi.json', status: 1, rtl: 0 }`
     - `{ name: 'Gujarati', code: 'gu', file_name: 'gu.json', status: 1, rtl: 0 }`
   - *Impact:* Without these rows, `getWebSettings()` omits them from `data.languages`, causing `Layout.jsx` to reject `?lang=hi` and `?lang=gu` as invalid.
2. **Backend Language File Locations:**
   - Web frontend downloads language files via `/api/get_languages?language_code={code}&web_language_file=1`.
   - Backend reads from `Ebroker-Admin/public/web_languages/{code}.json`.
   - Therefore, `hi.json` (completed) and `gu.json` (new) must exist in `Ebroker-Admin/public/web_languages/` as well as `eBroker-Web/src/utils/`.
3. **Synchronous Bundling vs Async Loading (Hydration Safety):**
   - If `eBroker-Web` relies solely on async API loading, the initial server-side render and client-side hydration will mismatch, or flash English text until the network call completes.
   - Bundling `en.json`, `hi.json`, and `gu.json` directly into `src/utils/` via `translation.js` guarantees instant, synchronous rendering without flash-of-untranslated-content (FOUC).
4. **Cookie Persistence:**
   - Setting `Cookies.set("language_code", localeCode, { expires: 365 })` enables Next.js server components / headers and subsequent page visits to remember the language without relying exclusively on URL query strings.
5. **OpenGraph Locale Compatibility in `MetaData.jsx`:**
   - `getLocaleFromLangCode` in `MetaData.jsx` maps `en` -> `en_US` and `hi` -> `hi_IN`.
   - Gujarati must be mapped: `'gu' => 'gu_IN'`.

---

## 8. Prioritized Audit Findings

| Finding ID | Severity | Category | Status | Evidence | Impact |
|---|---|---|---|---|---|
| **F-MB03-01** | **CRITICAL** | Runtime Defect | **CONFIRMED** | `translation.js` imports only `en.json`; `hi.json` and `gu.json` missing from `src/utils/`. | Frontend cannot bundle or fall back to Hindi or Gujarati locally. |
| **F-MB03-02** | **CRITICAL** | Data / Configuration | **CONFIRMED** | `languages` DB table contains only `en`; `hi` and `gu` are missing from database. | `Layout.jsx` forcibly rewrites `?lang=hi` and `?lang=gu` back to `?lang=en`. Dropdown hidden. |
| **F-MB03-03** | **HIGH** | Missing Asset | **CONFIRMED** | `gu.json` does not exist anywhere across Web or Admin repos. | 100% of Gujarati translations are absent. |
| **F-MB03-04** | **HIGH** | Translation Gap | **CONFIRMED** | `Ebroker-Admin/public/web_languages/hi.json` is missing 351 keys present in `src/utils/en.json`. | Custom features (Stories, Country, Builder, Follow) render raw English keys in Hindi mode. |
| **F-MB03-05** | **MEDIUM** | State Persistence | **CONFIRMED** | No `language_code` cookie is set when language is selected in `Header.jsx`. | Language preference is lost when navigating to URLs without `?lang=` parameter. |
| **F-MB03-06** | **LOW** | SEO Metadata | **CONFIRMED** | `MetaData.jsx:getLocaleFromLangCode` lacks `'gu': 'gu_IN'`. | OG tags default to `gu_US` for Gujarati social media shares. |

---

## 9. Recommended Minimal Implementation Sequence

To ensure safety, zero regression, and step-by-step verification, implementation should be divided into **4 discrete, authorized steps**:

### Step 1: Complete Dictionaries Creation & Alignment
- **Scope:**
  1. Create complete, authentic Gujarati dictionary `eBroker-Web/src/utils/gu.json` (1,697 keys in Gujarati script).
  2. Create complete Hindi dictionary `eBroker-Web/src/utils/hi.json` (1,697 keys: merging existing 1,345 keys from Admin + translating the 351 missing custom keys).
  3. Mirror `hi.json` and `gu.json` to `Ebroker-Admin/public/web_languages/` so the backend API serves identical payloads.
  4. Also copy `gu.json` to `Ebroker-Admin/resources/lang/gu.json` for backend Blade/admin consistency.

### Step 2: Frontend Bundler & Context Integration
- **Scope:**
  1. Update `eBroker-Web/src/utils/translation.js` to import `en.json`, `hi.json`, and `gu.json`, returning the appropriate dictionary based on locale (`en`, `hi`, `gu`).
  2. Update `MetaData.jsx:getLocaleFromLangCode` to include `'gu': 'gu_IN'`.
  3. Verify JSON syntax and key parity across all 3 language files.

### Step 3: Persistence & API Header Alignment
- **Scope:**
  1. In `Header.jsx:handleLanguageChange` and `MobileMenu.jsx`, add `Cookies.set("language_code", newLang, { expires: 365 })`.
  2. In `axiosMiddleware.js:getStoredLocaleCode`, read `Cookies.get("language_code")` as immediate fallback if Redux state is not yet initialized.

### Step 4: Database Registration & Verification
- **Scope:**
  1. Insert/ensure active rows in `languages` table for Hindi (`hi`) and Gujarati (`gu`) via a safe database seeder or migration.
  2. Verify that `getWebSettings()` returns all 3 languages.
  3. Verify that `Header.jsx` and `MobileMenu.jsx` display the language dropdown with all 3 languages (English, हिन्दी, ગુજરાતી).
  4. Verify that language switching seamlessly toggles text across the homepage, listing pages, builder forms, and user dashboards without URL bounce.

---

## 10. Proposed Acceptance Criteria & Verification Plan

### Acceptance Criteria
| ID | Criterion | Verification Method |
|---|---|---|
| **AC-MB03-1** | `eBroker-Web/src/utils/` contains valid `en.json`, `hi.json`, and `gu.json`. | File existence & JSON parse check |
| **AC-MB03-2** | Key parity: `hi.json` and `gu.json` contain 100% of the 1,697 keys present in `en.json`. | Automated parity test script |
| **AC-MB03-3** | `translation.js` exports `getTranslationByLocale` resolving `en`, `hi`, and `gu` dictionaries. | Unit test assertion |
| **AC-MB03-4** | `Ebroker-Admin/public/web_languages/` contains matching `hi.json` and `gu.json`. | File existence check |
| **AC-MB03-5** | `languages` database table contains active records for `en`, `hi`, and `gu`. | PHPUnit DB query assertion |
| **AC-MB03-6** | `GET /api/web-settings` returns `languages` array containing `en`, `hi`, and `gu`. | API route test |
| **AC-MB03-7** | Header and MobileMenu render language switcher with English, हिन्दी, and ગુજરાતી. | UI component check |
| **AC-MB03-8** | Active language persists in `language_code` cookie upon user selection. | Cookie assertion |
| **AC-MB03-9** | API requests include `Content-Language: hi` or `Content-Language: gu` matching active language. | Axios interceptor test |
| **AC-MB03-10** | Navigating to `/?lang=hi` or `/?lang=gu` renders translated text without redirecting to `en`. | Router test |
| **AC-MB03-11** | Zero regressions in Stories (12/12), Become Builder (8/8 Node, 7/7 PHPUnit), and Security (26/26). | Full regression test suite |

### Verification Script Command to Create
`eBroker-Web/scripts/test_mb03_localization_parity.js`:
- Asserts JSON validity of `en.json`, `hi.json`, `gu.json`.
- Compares key sets and fails if any key from `en.json` is missing in `hi.json` or `gu.json`.
- Tests `getTranslationByLocale("en")`, `getTranslationByLocale("hi")`, `getTranslationByLocale("gu")`.
- Validates that sample text from Stories, Builder, and Country features are translated in Hindi and Gujarati.

---

## 11. Out-of-Scope Items & Decisions Requiring User Approval

1. **User-Generated Content Translation:**
   - Property titles, project descriptions, and agent bios entered by users in English should remain in their original input language. Machine-translating dynamic user database content on-the-fly is out of scope.
2. **Flutter App Code Changes:**
   - The Flutter repository is reference-only. While the backend JSON files in `public/languages/` can be provided for future mobile updates, modifying Flutter Dart code is out of scope.
3. **RTL Support:**
   - Both Gujarati and Hindi are Left-to-Right (LTR). No RTL styling modifications are required for this milestone.
4. **Decisions for User Approval:**
   - Confirm whether the 4-step implementation sequence meets requirements.
   - Confirm language display names for the UI switcher:
     - English: **English**
     - Hindi: **हिन्दी**
     - Gujarati: **ગુજરાતી**

---

## 12. Working-Tree State & Audit Limitations

- **Git Branch:** `feature/1.8.0-custom-integration`
- **Working Tree:** All pre-existing user modifications and task MB-01 / MB-02 changes are preserved.
- **Audit Modifications:** Strictly limited to writing this single audit report (`eBroker-Web/audits/pre-implementation/MB-03-trilingual-localization-audit.md`) and non-destructive scratch inspection scripts.
- **Limitations:** Live browser click testing was not performed in this turn to avoid mutating session cookies; all findings are backed by static AST parsing, filesystem analysis, and database schema examination.

---

## 13. Audit Conclusion & Recommendation

### **Recommendation: PROCEED TO IMPLEMENTATION UPON AUTHORIZATION**
The architecture is well-prepared, the gaps have been identified down to the exact missing keys (351 in Hindi, 1,697 in Gujarati), and the path to full trilingual parity is clear.

---

**MANDATORY AUDIT STOP:** This audit is complete. No application code, dictionaries, or database records have been modified. Stopped and awaiting explicit user authorization before beginning implementation.
