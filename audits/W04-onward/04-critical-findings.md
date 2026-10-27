# SQUARE29 / EBROKER — CRITICAL FINDINGS REGISTER

**Auditor:** Senior Software Architect & Lead Full-Stack Code Auditor  
**Audit Target:** `D:\Project\real estate\code\mymodified` (`eBroker-Web`, `Ebroker-Admin`, `ebroker-app-code`)  
**Audit Date:** October 22, 2026  

---

## 1. Overview & Classification Schema

This document catalogues all critical, high, and medium-severity findings across security, privacy, data integrity, runtime correctness, and platform compatibility.

Findings are divided into two categories:
1. **Historical W06 Findings Verification**: Status verification of the four primary issues previously reported in Milestone W06A (`SEC-01`, `PRIV-01`, `INT-01/02`, `UX-01`).
2. **Current Audit Discoveries**: Newly uncovered defects, contract mismatches, and architectural gaps impacting Square29's launch.

Severity Ratings:
- **`CRITICAL`**: Direct vulnerability to exploit, authentication bypass, data loss, or fatal runtime crash blocking a primary user journey.
- **`HIGH`**: Broken feature workflow, unhandled network exception, or privacy violation.
- **`MEDIUM`**: Incomplete integration, missing standard localization, or cache/performance inefficiency.
- **`LOW`**: Code quality anomaly, redundant route definition, or minor warning.

---

## 2. Verification of Historical W06 Findings

### FINDING W06-SEC-01: Telegram Media Bot Token Exposure in Public URLs
- **Historical Severity:** `CRITICAL`
- **Initial State:** In `TelegramStorageService.php:143`, media URLs directly returned `https://api.telegram.org/file/bot{$this->botToken}/...`, allowing any client or scraper to harvest the bot token and take full administrative control of the Telegram bot.
- **Verification in Current Codebase:**
  - Audited `Ebroker-Admin/app/Services/TelegramStorageService.php` (Lines 150–220).
  - Method `getFileUrl(string $fileId)` now calls `url('/api/telegram-media/' . urlencode($fileId))`. The bot token `$this->botToken` is strictly retained server-side.
  - Audited `Ebroker-Admin/app/Http/Controllers/Api/TelegramMediaApiController.php`: Endpoint strictly validates `$fileId` with regex `/^[a-zA-Z0-9_\-]+$/`, rejects path traversal (`../../`), blocks arbitrary proxying, and streams data from a local SHA-256 disk cache.
  - Audited `Ebroker-Admin/app/Services/FileService.php:formatCnameUrl`: Legacy database records containing bot tokens are intercepted and rewritten to `/api/telegram-media-legacy?path=...` with the token stripped.
  - Executed automated test suite: `php ./vendor/bin/phpunit tests/Feature/Security/TelegramMediaSecurityTest.php` -> **5 / 5 passed (100%)**.
- **Current Audited Status:** **`VERIFIED_REMEDIATED`**. The bot token leak is completely closed.

---

### FINDING W06-PRIV-01: Agent Followers Plaintext Email Exposure
- **Historical Severity:** `HIGH`
- **Initial State:** `/api/agent-dashboard/followers` returned unmasked personal email addresses of all user followers to agents, enabling unauthorized PII harvesting and violating data minimization principles.
- **Verification in Current Codebase:**
  - Audited `Ebroker-Admin/app/Services/HelperService.php`: Method `maskEmail(?string $email)` masks usernames (e.g. `j****e@example.com`).
  - Audited `Ebroker-Admin/app/Http/Controllers/Api/AgentApiController.php:570`: `maskEmail` is applied across all follower records before JSON serialization.
  - Audited `eBroker-Web/src/components/agent/AgentFollowers.jsx:135`: Detects masked emails (`email.includes('*')`) and renders a styled privacy badge instead of a broken `mailto:` link.
  - Audited `ebroker-app-code/lib/ui/screens/agent_dashboard/models/agent_follower_model.dart`: Flutter model verified to parse masked email strings without runtime exception.
  - Executed automated tests: `AgentFollowerPrivacyTest.php` (2/2 passed) and `test_w06d_followers_privacy_validation.js` (5/5 passed).
- **Current Audited Status:** **`VERIFIED_REMEDIATED`**. Follower PII is masked server-side while preserving API schema backward compatibility.

---

### FINDING W06-INT-01 & INT-02: Country Cache Key Separation & Listing Dropdown Reaction
- **Historical Severity:** `HIGH`
- **Initial State:** Homepage React Query cache keys omitted `activeCountryId`, serving stale cached sections from a previously selected country. Listing pages (`PropertyList.jsx` and `ProjectListing.jsx`) did not include `activeCountryId` in their fetch effect dependencies.
- **Verification in Current Codebase:**
  - Audited `eBroker-Web/src/components/home/Home.jsx`: Lines 45–115 bind `const activeCountryId = useActiveCountryId();` and append `activeCountryId || ""` to the cache keys of all 7 homepage queries (`homepageSections`, `homepagePropertySections`, `homepageProjectSections`, `homepageOtherSections`, `homePageMap`, `homePageCities`, `homeAdBanners`).
  - Audited `eBroker-Web/src/components/layout/Header.jsx`: In `handleCountryChange(newCountry)`, `queryClient.invalidateQueries` is called on all homepage section keys and stories queries.
  - Audited `eBroker-Web/src/components/pagescomponents/PropertyList.jsx` (Lines 82, 192): `activeCountryId` is bound and included in the `fetchData` and `useEffect` dependency arrays (`[filters, router?.isReady, sortBy, activeCountryId]`).
  - Audited `eBroker-Web/src/components/project-listing/ProjectListing.jsx` (Lines 64, 150): `activeCountryId` is bound and included in the `useEffect` dependency array.
  - Executed automated test suite: `node scripts/test_w06b_cache_and_playback_validation.js` -> **8 / 8 passed (100%)**.
- **Current Audited Status:** **`VERIFIED_REMEDIATED`**. Country switching instantly triggers fresh network refetches and isolates cache partitions.

---

### FINDING W06-UX-01: Story Video Player Freeze on Playback Error
- **Historical Severity:** `MEDIUM`
- **Initial State:** `<video>` in `StoryViewer.jsx` lacked an `onError` event handler. Broken, deleted, or unsupported video codecs caused the viewer to freeze on a blank black frame until the 5-second timer elapsed.
- **Verification in Current Codebase:**
  - Audited `eBroker-Web/src/components/stories/StoryViewer.jsx`: Introduces `hasVideoError` state reset per story item. Implements `onError={handleVideoError}` on the `<video>` tag.
  - When an error occurs, renders a stylized fallback UI with a red alert halo, localized error title (`t("videoPlaybackError")`), description (`t("videoPlaybackErrorDesc")`), and an interactive "Next Story" (`t("skipToNext")`) button triggering `handleNext()`.
  - Added localized keys to `src/utils/en.json`.
  - Verified by `test_w06b_cache_and_playback_validation.js` (Test 6 & 7 passed).
- **Current Audited Status:** **`VERIFIED_REMEDIATED`**. Graceful fallback and interactive user skip control are active.

---

## 3. Newly Discovered Critical Findings & Architectural Gaps

---

### FINDING CUR-01: Become Builder Verification API Route Mismatch
- **Severity:** `HIGH`
- **Category:** Runtime Correctness / API Contract Defect
- **Affected Files:**
  - `eBroker-Web/src/components/become-builder/BecomeBuilderForm.jsx` (Lines 33–47)
  - `eBroker-Web/src/api/apiRoutes.js` (Lines 2494–2520)
  - `eBroker-Web/src/api/apiEndpoints.js` (Lines 67–72)
  - `Ebroker-Admin/routes/api.php` (Lines 213–216)
- **Evidence:**
  In `eBroker-Web/src/api/apiEndpoints.js`:
  ```javascript
  export const GET_BUILDER_VERIFICATION_FORM = "get-builder-verification-form";
  export const GET_BUILDER_VERIFICATION_FORM_FIELDS = "get-builder-verification-form-fields";
  export const APPLY_BUILDER_VERIFICATION = "apply-builder-verification";
  export const GET_BUILDER_VERIFICATION_FORM_VALUES = "get-builder-verification-form-values";
  ```
  However, in `Ebroker-Admin/routes/api.php`, **no such endpoints exist**. The actual Laravel routes are:
  ```php
  Route::get('get_user_verification_form', [VerificationApiController::class, 'getUserVerificationForm'])->name('get-user-verification-form');
  Route::get('get_user_verification_form_values', [VerificationApiController::class, 'getUserVerificationFormValues'])->name('get-user-verification-form-values');
  Route::post('apply_user_verification', [VerificationApiController::class, 'applyUserVerification'])->name('apply-user-verification');
  ```
  The backend controller `VerificationApiController` distinguishes form types using the query parameter `form_type = 'become_builder'`.
- **Runtime Impact:**
  When an applicant accesses `/become-builder-form`, TanStack Query calls `GET /api/get-builder-verification-form?form_type=become_builder`. Laravel responds with **HTTP 404 Not Found**. The dynamic form fails to render, leaving the user on an infinite skeleton loader or error state, completely blocking builder onboarding.
- **Root Cause:** Task W07 was skipped as a dedicated milestone, leaving this route unaligned from the legacy codebase.
- **Recommended Remediation:**
  Update `eBroker-Web/src/api/apiEndpoints.js` to point `GET_BUILDER_VERIFICATION_FORM` to `"get_user_verification_form"` and `APPLY_BUILDER_VERIFICATION` to `"apply_user_verification"`, or add alias routes in `Ebroker-Admin/routes/api.php`.

---

### FINDING CUR-02: Missing Gujarati & Hindi Localization in Web Frontend
- **Severity:** `MEDIUM`
- **Category:** Indian Marketplace Requirement / User Experience
- **Affected Files:**
  - `eBroker-Web/src/utils/translation.js` (Lines 1–11)
  - `eBroker-Web/src/utils/en.json`
  - `Ebroker-Admin/resources/lang/`
- **Evidence:**
  In `eBroker-Web/src/utils/translation.js`:
  ```javascript
  import enTranslation from "./en.json";
  export const getTranslationByLocale = (locale) => {
    switch (locale) {
      case "en":
        return enTranslation;
      default:
        return enTranslation;
    }
  };
  ```
  The frontend codebase bundles only English (`en.json`).
  In the backend repository `Ebroker-Admin/resources/lang`:
  - `en.json` (English) exists.
  - `hi.json` (Hindi) exists.
  - `fr.json` (French) exists.
  - `ru.json` (Russian) exists.
  - **`gu.json` (Gujarati) is completely missing** from both backend and frontend.
- **Impact:**
  Square29 is targeted at the Indian real-estate market, specifically Gujarat/Western India and major metro hubs. The absence of Gujarati (`gu`) and the unbundled state of Hindi (`hi`) prevents regional users from browsing, searching, or submitting inquiries in their native language.
- **Recommended Remediation:**
  1. Generate canonical `gu.json` dictionary covering all 1,200+ translation keys.
  2. Bundle `hi.json` and `gu.json` into `eBroker-Web/src/utils/` and update `translation.js` to support `en`, `hi`, and `gu` locales with full cookie and query parameter persistence.

---

### FINDING CUR-03: Duplicate Route Group in Backend `routes/api.php`
- **Severity:** `LOW`
- **Category:** Code Quality / Backend Hygiene
- **Affected Files:**
  - `Ebroker-Admin/routes/api.php` (Lines 150–164)
- **Evidence:**
  ```php
  150: /** Stories — agent upload/delete (auth:sanctum + agent) */
  151: Route::group(['middleware' => ['agent']], function () {
  152:     Route::post('upload-story', [StoryApiController::class, 'upload'])->name('upload-story');
  153:     Route::delete('delete-story', [StoryApiController::class, 'destroy'])->name('delete-story');
  154:     Route::get('my-stories', [StoryApiController::class, 'myStories'])->name('my-stories');
  155: });
  ...
  158: /** Stories — agent upload/delete (auth:sanctum + agent) */
  159: Route::group(['middleware' => ['agent']], function () {
  160:     Route::post('upload-story', [StoryApiController::class, 'upload'])->name('upload-story');
  161:     Route::delete('delete-story', [StoryApiController::class, 'destroy'])->name('delete-story');
  162:     Route::get('my-stories', [StoryApiController::class, 'myStories'])->name('my-stories');
  163: });
  ```
  The exact same 6-line route block is declared twice in immediate succession.
- **Impact:**
  No runtime crash occurs because Laravel overwrites route names with the second definition. However, it indicates accidental copy-paste during W05A manual edits and clutters `php artisan route:list`.
- **Recommended Remediation:**
  Remove lines 158–164 in `Ebroker-Admin/routes/api.php`.

---

### FINDING CUR-04: Missing Duplicate Listing Detection Engine
- **Severity:** `MEDIUM`
- **Category:** Marketplace Integrity & Trust
- **Affected Subsystem:** Listing Ingestion & Property Creation
- **Evidence:**
  In `PropertyScraperService.php` and `PropertyApiController.php`, uniqueness is enforced only on internal database primary keys or exact URL matching.
  There is no fuzzy matching on:
  - Exact geo-coordinate radius (< 25 meters).
  - Building/Society name + Floor + Flat number combination.
  - Image perceptual hashing (pHash) to detect identical photos posted by different brokers.
- **Impact:**
  In open Indian real estate markets, multiple brokers frequently list the same builder apartment or resale property with slight variations in price, creating messy, low-trust search results on the portal.
- **Recommended Remediation:**
  Design a duplicate detection pipeline in the listing moderation workflow (similar to 99acres' "Verified Listing" deduplication algorithm).

---

### FINDING CUR-05: Missing Indian GST Compliant Invoicing
- **Severity:** `MEDIUM`
- **Category:** Monetization & Legal Compliance
- **Affected Subsystem:** Payment and Receipt Generation
- **Evidence:**
  `PaymentApiController::getPaymentReceipt` generates a basic payment receipt containing customer name, package title, and amount.
  It lacks:
  - 18% GST calculation (9% CGST + 9% SGST for intra-state Gujarat, or 18% IGST for inter-state).
  - Platform GSTIN and customer/agency GSTIN recording.
  - Sequential tax invoice numbering mandated by Indian GST regulations.
  - HSN/SAC code (997221 for real-estate agent brokerage and listing services).
- **Impact:**
  Commercial customers, builders, and registered real-estate agencies cannot claim input tax credit (ITC) for package purchases, leading to friction during monetization.
- **Recommended Remediation:**
  Implement a GST-compliant tax invoice generator in Laravel backend before enabling paid packages in India.
