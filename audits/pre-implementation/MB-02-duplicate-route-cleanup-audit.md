# PRE-IMPLEMENTATION AUDIT REPORT — MB-02
## Task: Backend API Route Hygiene & Duplicate Route Cleanup
**Auditor:** Lead Software Architect & Technical Auditor (Square29 / eBroker)  
**Date:** October 2026  
**Status:** **AUDIT COMPLETE — READY FOR AUTHORIZATION**  
**Workspace:** `D:\Project\real estate\code\mymodified`  
**Primary Repositories:** `Ebroker-Admin`, `eBroker-Web`  

---

## 1. Original Task Scope

- **Task Identifier:** MB-02 (Post-W06 Backlog)
- **Source Documents:**
  - `eBroker-Web/audits/W04-onward/06-prioritized-backlog.md` (Task MB-02, Priority P1)
  - `eBroker-Web/audits/W04-onward/04-critical-findings.md` (Finding CUR-03)
  - `eBroker-Web/audits/W04-onward/02-task-completion-matrix.md`
- **Original Objective:**
  Audit and clean up duplicate route registrations in the Laravel backend (`Ebroker-Admin/routes/api.php`), specifically addressing the accidental copy-paste duplicate Story agent route group.
- **Strict Boundary Constraints:**
  - AUDIT ONLY during this phase. No application source code modifications.
  - Distinguish genuine duplicate route registrations from intentional cross-client compatibility aliases.
  - Explicitly protect existing features: Stories, Country/Currency, Agent Follow, Save-as-Draft, Become Builder, RERA, bulk imports, watermark settings, Telegram storage security, and Flutter client endpoints.
  - Do not redirect or alter builder verification endpoints.

---

## 2. Current Repository State

- **Workspace Root:** `D:\Project\real estate\code\mymodified`
- **Active Git Branch:** `feature/1.8.0-custom-integration`
- **Working Tree Cleanliness:** Preserved. Uncommitted customizations across both frontend and backend are kept intact without git checkout, reset, stash, clean, or branch switching.
- **Target File Inspected:** `Ebroker-Admin/routes/api.php` (417 lines total).

---

## 3. Findings with Source Evidence

### Finding 1: Confirmed Literal Duplicate Route Group in `Ebroker-Admin/routes/api.php`
- **Location:** Lines 150–156 vs Lines 158–164.
- **Evidence:**
  ```php
  150:     /** Stories — agent upload/delete (auth:sanctum + agent) */
  151:     Route::group(['middleware' => ['agent']], function () {
  152:         Route::post('upload-story', [StoryApiController::class, 'upload'])->name('upload-story');
  153:         Route::delete('delete-story', [StoryApiController::class, 'destroy'])->name('delete-story');
  154:         Route::get('my-stories', [StoryApiController::class, 'myStories'])->name('my-stories');
  155:     });
  156:     /*********************************************************************** */
  157: 
  158:     /** Stories — agent upload/delete (auth:sanctum + agent) */
  159:     Route::group(['middleware' => ['agent']], function () {
  160:         Route::post('upload-story', [StoryApiController::class, 'upload'])->name('upload-story');
  161:         Route::delete('delete-story', [StoryApiController::class, 'destroy'])->name('delete-story');
  162:         Route::get('my-stories', [StoryApiController::class, 'myStories'])->name('my-stories');
  163:     });
  164:     /*********************************************************************** */
  ```
- **Analysis:**
  - Both blocks reside inside `Route::group(['middleware' => ['auth:sanctum']], function () { ... })` (Line 50).
  - Both blocks apply the exact same nested middleware: `['middleware' => ['agent']]`.
  - Both register the exact same 3 routes:
    - `POST api/upload-story` -> `StoryApiController@upload` (`upload-story`)
    - `DELETE api/delete-story` -> `StoryApiController@destroy` (`delete-story`)
    - `GET api/my-stories` -> `StoryApiController@myStories` (`my-stories`)
  - Static AST and token parser confirms: Exactly two declarations exist in `routes/api.php` for each of these three routes.
  - When Laravel builds its in-memory `RouteCollection`, the second definition overwrites the first definition for the URI and route name.
  - While it does not trigger a runtime crash, it wastes memory during route compilation, clutters route registration, and represents redundant copy-paste debris from the W05A manual merge.

### Finding 2: Dead Commented-out Monolithic Routes
- **Location:** `Ebroker-Admin/routes/api.php` lines 29, 253, 255, 258, 259, 354, 362, 389.
- **Evidence:**
  - Line 29: `// use App\Http\Controllers\ApiController;`
  - Line 253: `// Route::post('set_property_inquiry', [ApiController::class, 'set_property_inquiry'])->name('set-property-inquiry');`
  - Line 255: `// Route::post('delete_favourite', [ApiController::class, 'delete_favourite'])->name('delete-favourite');`
  - Line 258: `// Route::post('delete_inquiry', [ApiController::class, 'delete_inquiry'])->name('delete-inquiry');`
  - Line 259: `// Route::post('add_edit_user_interest', [ApiController::class, 'add_edit_user_interest'])->name('add-edit-user-interest');`
  - Line 354: `// Route::post('mortgage_calc', [ApiController::class, 'mortgage_calc'])->name('mortgage_calc');`
  - Line 362: `// Route::get('get_package', [ApiController::class, 'get_package']);`
  - Line 389: `// Route::get('homepage-data', [ApiController::class, 'homepageData']);`
- **Analysis:**
  - Controller `App\Http\Controllers\ApiController.php` was deleted during architectural modularization into domain controllers (`PropertyApiController`, `PackageApiController`, `ContentApiController`).
  - These lines are commented out and produce no runtime overhead, but represent historical dead comments.

### Finding 3: Frontend Dual-Constant Mapping in `eBroker-Web`
- **Location:** `eBroker-Web/src/api/apiEndpoints.js` lines 44 and 48:
  - Line 44: `export const GET__MY_PROJECTS = "get-added-projects";`
  - Line 48: `export const GET_ADDED_PROJECTS = "get-added-projects";`
- **Analysis:**
  - `GET__MY_PROJECTS` (with double underscore) is imported and actively consumed by `eBroker-Web/src/api/apiRoutes.js:605`.
  - Both constants resolve to the same valid backend route `"get-added-projects"`.
  - Preserving both constants is essential to prevent breaking `apiRoutes.js`.

---

## 4. Confirmed Duplicates versus Intentional Aliases

| Route Pattern / Group | Type | Current Status | Action | Rationale |
|---|---|---|---|---|
| `POST api/upload-story`<br>`DELETE api/delete-story`<br>`GET api/my-stories`<br>(lines 158–164) | **Confirmed Duplicate** | Declared twice in immediate succession with identical middleware | **REMOVE** | Accidental duplicate block. Lines 150–156 provide complete coverage. |
| `get-builder-verification-form` (kebab-case)<br>`get_builder_verification_form` (snake-case)<br>(lines 243 & 248) | **Intentional Compatibility Alias** | Both registered under `auth:sanctum` | **PRESERVE** | Kebab-case consumed by Next.js web (`BecomeBuilderForm.jsx`); snake-case consumed by Flutter / legacy conventions. |
| `apply-builder-verification`<br>`apply_builder_verification`<br>(lines 242 & 247) | **Intentional Compatibility Alias** | Both registered under `auth:sanctum` | **PRESERVE** | Multi-client compatibility for builder onboarding form submission. |
| `get-builder-verification-form-fields`<br>`get_builder_verification_form_fields`<br>(lines 244 & 249) | **Intentional Compatibility Alias** | Both registered under `auth:sanctum` | **PRESERVE** | Multi-client compatibility for builder form field retrieval. |
| `get-builder-verification-form-values`<br>`get_builder_verification_form_values`<br>(lines 245 & 250) | **Intentional Compatibility Alias** | Both registered under `auth:sanctum` | **PRESERVE** | Multi-client compatibility for builder verification values retrieval. |
| `get_user_verification_form`<br>`get_user_verification_form_values`<br>`apply_user_verification`<br>(lines 213–215) | **Distinct Domain Feature** | Customer KYC verification under `['middleware' => ['user']]` | **PRESERVE** | Dedicated to Customer KYC (`verify_customer_forms`). Completely separate from Builder verification. |
| `telegram-media/{fileId}`<br>`telegram-media-legacy`<br>(lines 411 & 414) | **Intentional Security Architecture** | Public media proxy without role middleware | **PRESERVE** | W06-SEC-01 remediation: securely proxies Telegram media without leaking bot token. |
| `flutterwave-payment-status`<br>`flutterwave-payment-status-web`<br>(lines 347 & 348) | **Intentional Client Separation** | Distinct callback routes | **PRESERVE** | Mobile app webhook callback vs web browser redirect callback. |
| `web-settings`<br>`app-settings`<br>`get_app_settings`<br>(lines 373–375) | **Intentional Client Separation & Compatibility** | Scoped settings endpoints | **PRESERVE** | Web, mobile, and legacy client compatibility. |

---

## 5. Active Consumers and Compatibility Risks

### Active Consumers of Story Routes:
1. **Frontend (`eBroker-Web`):**
   - `apiEndpoints.js:192-196`: `GET_STORIES = "get-stories"`, `UPLOAD_STORY = "upload-story"`, `STORY_VIEW = "story-view"`, `MY_STORIES = "my-stories"`, `DELETE_STORY = "delete-story"`.
   - `apiRoutes.js:2550-2590`: Exports `getStoriesApi`, `uploadStoryApi`, `recordStoryViewApi`, `getMyStoriesApi`, `deleteStoryApi`.
   - `src/components/stories/StoriesRail.jsx`, `StoryViewer.jsx`, `AgentSidebar.jsx`.
2. **Flutter App (`ebroker-app-code`):**
   - `lib/utils/api.dart:171-175`:
     ```dart
     static const String getStories = 'get-stories';
     static const String storyView = 'story-view';
     static const String uploadStory = 'upload-story';
     static const String deleteStory = 'delete-story';
     static const String myStories = 'my-stories';
     ```

### Risk Assessment of Removing Lines 158–164:
- **Risk Level:** **ZERO RISK.**
- **Reasoning:** Lines 150–156 register the exact same endpoints (`upload-story`, `delete-story`, `my-stories`) with the exact same middleware (`auth:sanctum` + `agent`) pointing to the exact same controller actions in `StoryApiController`. Removing the redundant block leaves lines 150–156 intact and fully operational.

---

## 6. Recommended Minimal Changes

1. **Remove Duplicate Block in `Ebroker-Admin/routes/api.php`:**
   Delete lines 158–164:
   ```diff
   -    /** Stories — agent upload/delete (auth:sanctum + agent) */
   -    Route::group(['middleware' => ['agent']], function () {
   -        Route::post('upload-story', [StoryApiController::class, 'upload'])->name('upload-story');
   -        Route::delete('delete-story', [StoryApiController::class, 'destroy'])->name('delete-story');
   -        Route::get('my-stories', [StoryApiController::class, 'myStories'])->name('my-stories');
   -    });
   -    /*********************************************************************** */
   ```
2. **Do Not Modify Any Other Files:**
   - Do not remove compatibility aliases (`get_builder_verification_form`, `telegram-media-legacy`, `app-settings`).
   - Do not alter `apiEndpoints.js` or `apiRoutes.js`.
   - Do not modify Flutter `api.dart`.

---

## 7. Files Likely to Change

| File Path | Repository | Action | Expected Line Diff |
|---|---|---|---|
| `routes/api.php` | `Ebroker-Admin` | Delete lines 158–164 (duplicate route group) | -7 lines |

---

## 8. Exact Acceptance Criteria

| ID | Criterion | Verification Method |
|---|---|---|
| **AC-MB02-1** | `Ebroker-Admin/routes/api.php` contains exactly one route definition for `upload-story`, `delete-story`, and `my-stories`. | Static code audit / script |
| **AC-MB02-2** | `php artisan route:list --name=upload-story` displays exactly 1 route mapped to `StoryApiController@upload` with `auth:sanctum` and `agent` middleware. | CLI execution |
| **AC-MB02-3** | `php artisan route:list --name=my-stories` displays exactly 1 route mapped to `StoryApiController@myStories`. | CLI execution |
| **AC-MB02-4** | `php artisan route:list --name=delete-story` displays exactly 1 route mapped to `StoryApiController@destroy`. | CLI execution |
| **AC-MB02-5** | All 12 Story validation tests in `test_w05a_stories_validation.js` pass with 0 failures. | Automated test suite |
| **AC-MB02-6** | All 8 Become Builder contract tests in `test_become_builder_contract.js` and 7 PHPUnit tests in `BuilderVerificationContractTest.php` pass without regression. | Automated test suite |
| **AC-MB02-7** | All 26 Security feature tests pass without regression. | PHPUnit test suite |
| **AC-MB02-8** | No intentional route aliases (`builder_verification`, `telegram-media-legacy`, `web-settings`) are removed. | Route audit |

---

## 9. Test Plan and Actual Baseline Results

### Baseline Test Results (Executed Prior to Implementation)
1. **Story Feature Validation:**
   ```bash
   node scripts/test_w05a_stories_validation.js
   ```
   - **Result:** **12 / 12 passed (Exit code 0)**
2. **Cache & Playback Verification:**
   ```bash
   node scripts/test_w06b_cache_and_playback_validation.js
   ```
   - **Result:** **8 / 8 passed (Exit code 0)**
3. **Become Builder Contract Suite:**
   ```bash
   node scripts/test_become_builder_contract.js
   ```
   - **Result:** **8 / 8 passed (Exit code 0)**
4. **Backend Security Suite:**
   ```powershell
   php artisan test --filter=Security
   ```
   - **Result:** **26 / 26 passed (Exit code 0)**
5. **Builder Verification PHPUnit Suite:**
   ```powershell
   php artisan test --filter=BuilderVerificationContractTest
   ```
   - **Result:** **7 / 7 passed (Exit code 0)**
6. **Total Baseline Tests:** **61 / 61 passed (100%)**

### Post-Implementation Test Execution Plan
After user authorization of Step 1:
1. Run `php -l routes/api.php` to verify PHP syntax integrity.
2. Run `php artisan route:list --name=upload-story` to confirm single route registration.
3. Run `node scripts/test_w05a_stories_validation.js` to ensure zero regression in Stories subsystem.
4. Run `node scripts/test_become_builder_contract.js` and `php artisan test --filter=BuilderVerificationContractTest` to ensure builder onboarding remains completely intact.
5. Run `php artisan test --filter=Security` to verify security controls.

---

## 10. Unknowns and Blockers

- **Blockers:** None.
- **Unknowns:** None. The duplicate definition is localized, easily verified, and independent of other modules.

---

## 11. Audit Recommendation

### **Recommendation: PROCEED WITH NARROWED SCOPE**
- **Approved Scope:** Remove only lines 158–164 in `Ebroker-Admin/routes/api.php`.
- **Do Not Expand Scope:** Retain all intentional route aliases and frontend constants.

---

**MANDATORY AUDIT STOP:** This document completes the pre-implementation audit for task MB-02. In compliance with operating rules, no application source code has been modified. Awaiting explicit user authorization before implementing this change.
