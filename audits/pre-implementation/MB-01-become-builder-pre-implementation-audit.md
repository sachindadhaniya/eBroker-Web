# PRE-IMPLEMENTATION AUDIT REPORT — MB-01 / W07-R
## Task: Become Builder Endpoint Remediation
**Auditor:** Lead Software Architect & Technical Auditor (Square29 / eBroker)  
**Date:** October 2026  
**Status:** **ALREADY COMPLETE (VERIFIED & TESTED)**  
**Workspace:** `D:\Project\real estate\code\mymodified`  
**Primary Repositories:** `eBroker-Web`, `Ebroker-Admin`  

---

## 1. Task Identifier and Objective

- **Task Identifier:** MB-01 / W07-R (Post-W06 Backlog)
- **Objective:** Remediate the broken Become Builder onboarding API contract between the `eBroker-Web` frontend and the `Ebroker-Admin` Laravel backend. Ensure dynamic sectioned form fields can be fetched, existing values populated, builder applications submitted and persisted into `builder_verifications` and `builder_verification_values`, profile status fields correctly exposed, duplicate submissions prevented, and contract/feature regression test coverage established.

---

## 2. Current Repository State and Relevant Changes

### Repository Context
- **Workspace Root:** `D:\Project\real estate\code\mymodified`
- **Active Git Branch:** `feature/1.8.0-custom-integration`
- **Working Tree State:** Contains active uncommitted custom features preserved across both frontend and backend (e.g., Stories, Country/Currency, Agent Follow, Drafts, Watermark Manager, Bulk Import, Leaflet OSM fallbacks, SafeHttpClientService, Telegram Media controllers).
- **No Git State Violations:** No commits, rebases, checkouts, stashes, resets, or cleans have been performed or will be performed.

### Working Tree Delta for MB-01
The following files are modified or added for MB-01:
- `Ebroker-Admin/config/global.php` (Modified: added `BUILDER_VERIFICATION_DOC_PATH`)
- `Ebroker-Admin/app/Models/Customer.php` (Modified: added `becomeBuilder()` and `verifyBuilder()` relations)
- `Ebroker-Admin/app/Http/Controllers/Api/ProfileApiController.php` (Modified: added builder status/reject reasons to profile responses)
- `Ebroker-Admin/app/Http/Controllers/Api/VerificationApiController.php` (Modified: implemented `getBuilderVerificationForm`, `getBuilderVerificationFormFields`, `getBuilderVerificationFormValues`, and `applyBuilderVerification`)
- `Ebroker-Admin/routes/api.php` (Modified: registered kebab-case and snake_case builder verification routes under `auth:sanctum`)
- `Ebroker-Admin/tests/Feature/BuilderVerificationContractTest.php` (Added: 7 PHPUnit test cases)
- `eBroker-Web/scripts/test_become_builder_contract.js` (Added: 8 automated contract tests)
- `eBroker-Web/audits/MB-01/MB-01-implementation-report.md` (Added: implementation documentation)

---

## 3. Original Requirement and Source

- **Original Audit Hypothesis:**
  The W04–W06 backlog audit originally suggested:
  > *"The frontend requests `get-builder-verification-form` with `form_type=become_builder`. Laravel allegedly registered `get_user_verification_form` and `apply_user_verification`. Fix the contract mismatch."*
- **Actual Code Architecture Discovery:**
  A comprehensive inspection of the database schema and models revealed that `get_user_verification_form` operates on flat single-step KYC customer verification (`verify_customer_forms`, `verify_customers`, `verify_customer_values`). In contrast:
  - Migration `2026_06_19_032042_create_builder_verification_tables.php` established dedicated tables for builder onboarding:
    - `builder_verification_form_sections`
    - `builder_verification_forms`
    - `builder_verification_form_values`
    - `builder_verifications`
    - `builder_verification_values`
  - `BecomeBuilderForm.jsx` specifically expects multi-step sectioned forms (`section.builder_verification_forms`) and handles `form_type=become_builder`.
  - Pointing `BecomeBuilderForm.jsx` to `get_user_verification_form` would have broken the multi-step dynamic sectioning and corrupted customer KYC data.

---

## 4. Current Implementation Status

**Status: FULLY IMPLEMENTED AND VERIFIED.**

The Become Builder workflow is completely implemented, connected, and covered by automated tests on both backend and frontend:
1. **Frontend Endpoints & API Helpers (`eBroker-Web`):**
   - `apiEndpoints.js`: Lines 67–72 define `GET_BUILDER_VERIFICATION_FORM`, `GET_BUILDER_VERIFICATION_FORM_FIELDS`, `APPLY_BUILDER_VERIFICATION`, and `GET_BUILDER_VERIFICATION_FORM_VALUES`.
   - `apiRoutes.js`: Lines 2494–2530 implement `getBuilderVerificationFormApi`, `getBuilderVerificationFormFieldsApi`, `getBuilderVerificationFormValuesApi`, and `applyBuilderVerificationApi`.
   - `BecomeBuilderForm.jsx`: Consumes TanStack queries to fetch dynamic sectioned schemas, reads existing application values, performs client-side validation, submits multipart payloads, and displays status alerts.
2. **Backend Routing & Middleware (`Ebroker-Admin`):**
   - `routes/api.php`: Lines 242–251 register both kebab-case (`get-builder-verification-form`, `apply-builder-verification`) and snake_case aliases (`get_builder_verification_form`, `apply_builder_verification`) under `auth:sanctum`.
3. **Backend Controller & Business Logic (`Ebroker-Admin`):**
   - `VerificationApiController.php`: Fully implements dynamic schema retrieval with translation fallbacks, user application value population, multipart file document storage, checkbox and option list validation, duplicate submission protection (blocking already-approved builders with HTTP 400), and admin notification dispatch.
4. **Customer Profile Integration:**
   - `Customer.php`: Eloquent relations `becomeBuilder()` and `verifyBuilder()`.
   - `ProfileApiController.php`: `getUserData()` and `update_profile()` return `become_builder_status`, `builder_verification_status`, `is_builder`, and reject reasons.
5. **Configuration:**
   - `config/global.php`: `'BUILDER_VERIFICATION_DOC_PATH' => 'builder-verification/'`.

---

## 5. Root-Cause Evidence

The defect occurred because the builder role feature was partially built during previous iterations:
1. Migration `2026_06_19_032042_create_builder_verification_tables.php` was applied and Eloquent models created.
2. Admin panel management controllers (`BuilderVerificationFormSectionController`, `BuilderVerificationFormController`) were created.
3. The Next.js frontend pages and components (`BecomeBuilderForm.jsx`, `apiEndpoints.js`, `apiRoutes.js`) were authored expecting the backend endpoints.
4. **The gap:** The controller handler methods in `VerificationApiController.php` and the route declarations in `routes/api.php` were left unimplemented, resulting in HTTP 404 RouteNotFound errors when any user navigated to `/become-builder-form`.

---

## 6. Relevant File Paths, Routes and Contracts

### File Paths
| Repository | File Path | Role |
|---|---|---|
| `eBroker-Web` | `src/api/apiEndpoints.js` | Endpoint URI constants |
| `eBroker-Web` | `src/api/apiRoutes.js` | Axios API client wrappers |
| `eBroker-Web` | `src/components/become-builder/BecomeBuilderForm.jsx` | Multi-step form UI and submission handler |
| `Ebroker-Admin` | `routes/api.php` | Sanctum-authenticated route declarations |
| `Ebroker-Admin` | `app/Http/Controllers/Api/VerificationApiController.php` | API endpoint handler and validation logic |
| `Ebroker-Admin` | `app/Http/Controllers/Api/ProfileApiController.php` | User profile serialization |
| `Ebroker-Admin` | `app/Models/Customer.php` | Customer model Eloquent relationships |
| `Ebroker-Admin` | `config/global.php` | Upload directory configuration |

### Real API Contract
| Endpoint | Method | Middleware | Request Parameters / Payload | Response Shape |
|---|---|---|---|---|
| `api/get-builder-verification-form` | GET | `auth:sanctum` | `form_type` (`become_builder` \| `verify_builder`) | `{ error: false, message: string, data: [ { id, title, builder_verification_forms: [...] } ] }` |
| `api/get-builder-verification-form-values` | GET | `auth:sanctum` | `form_type` (`become_builder` \| `verify_builder`) | `{ error: false, message: string, data: { status, builder_verification_values: [...] } }` |
| `api/apply-builder-verification` | POST | `auth:sanctum` | `form_type`, `form_fields[i][id]`, `form_fields[i][value]`, file uploads | `{ error: false, message: "Your become builder request has been submitted successfully...", data: null }` |

Aliases (`get_builder_verification_form`, `get_builder_verification_form_values`, `apply_builder_verification`) provide backward and cross-client compatibility.

---

## 7. Dependencies and Affected Features

- **Database Tables:** `customers`, `builder_verification_form_sections`, `builder_verification_forms`, `builder_verification_form_values`, `builder_verifications`, `builder_verification_values`.
- **Authentication:** `auth:sanctum` token-based customer authentication.
- **Role System:** Influences customer role transition to Builder upon administrative approval.
- **Existing Customizations Protected:** No changes made to KYC User Verification (`verify_customer_forms`), Agent Verification (`agent_verifications`), Stories, Country/Currency, or Agent Follow.

---

## 8. Security, Privacy and Data-Integrity Risks

- **Authentication Enforcement:** Unauthenticated calls receive HTTP 401. Verified by tests.
- **Tenant Isolation:** Users can only view and update their own verification submissions (`customer_id = Auth::id()`).
- **File Upload Security:** Files uploaded through builder verification are saved under dedicated, configured path `BUILDER_VERIFICATION_DOC_PATH` (`builder-verification/`) using Laravel's file storage helpers.
- **Idempotency & Duplicate Prevention:** Users already marked `approved` are rejected with HTTP 400 (`"You are already verified builder"`). Pending applications are updated atomically within DB transactions.
- **Input Validation:** Required field existence, option lists, and checkbox comma-separated values are validated against dynamic database definitions.

---

## 9. Minimal Implementation Steps (Completed)

1. [x] Add `'BUILDER_VERIFICATION_DOC_PATH' => 'builder-verification/'` in `Ebroker-Admin/config/global.php`.
2. [x] Add `becomeBuilder()` and `verifyBuilder()` relations in `Ebroker-Admin/app/Models/Customer.php`.
3. [x] Expose builder status fields in `Ebroker-Admin/app/Http/Controllers/Api/ProfileApiController.php`.
4. [x] Implement `getBuilderVerificationForm`, `getBuilderVerificationFormFields`, `getBuilderVerificationFormValues`, and `applyBuilderVerification` in `Ebroker-Admin/app/Http/Controllers/Api/VerificationApiController.php`.
5. [x] Register routes and aliases under `auth:sanctum` in `Ebroker-Admin/routes/api.php`.
6. [x] Author comprehensive PHPUnit test suite `BuilderVerificationContractTest.php`.
7. [x] Author frontend regression test suite `test_become_builder_contract.js`.
8. [x] Run full test suites and confirm 100% pass rate.

---

## 10. Exact Acceptance Criteria & Verification Status

| Criteria | Expected Behavior | Actual Observed Result | Status |
|---|---|---|---|
| AC-1 | Frontend constants match backend routes | `GET_BUILDER_VERIFICATION_FORM = "get-builder-verification-form"` matched | **PASS** |
| AC-2 | Form fetches dynamic schema | `getBuilderVerificationForm` returns sectioned form tree with fields | **PASS** |
| AC-3 | Values endpoint provides defaults | `getBuilderVerificationFormValues` returns status & value map | **PASS** |
| AC-4 | Submission endpoint validates & persists | `applyBuilderVerification` saves records into `builder_verifications` and `builder_verification_values` | **PASS** |
| AC-5 | Auth required on all endpoints | Unauthenticated requests receive HTTP 401 | **PASS** |
| AC-6 | Duplicate re-applications blocked | Approved builder re-submitting receives HTTP 400 error | **PASS** |
| AC-7 | Route aliases supported | Snake_case aliases route identically | **PASS** |
| AC-8 | No regression in existing tests | 104/104 existing regression tests pass | **PASS** |

---

## 11. Test Strategy and Executed Commands

### Command 1: Backend PHPUnit Feature Tests
```powershell
php artisan test --filter=BuilderVerificationContractTest
```
- **Exit Code:** `0`
- **Result:** 7/7 test cases passed (auth enforcement, validation, dynamic form retrieval, default values, form submission, duplicate approval prevention, snake_case aliases).

### Command 2: Frontend Contract Test Suite
```bash
node scripts/test_become_builder_contract.js
```
- **Exit Code:** `0`
- **Result:** 8/8 test cases passed (endpoint constants, API client methods, form payload construction, route registrations, controller methods, Customer model integration, global config, PHPUnit availability).

### Command 3: Full System Regression Suite
- `test_w05a_stories_validation.js`: 12/12 passed
- `test_w05b_country_currency_validation.js`: 14/14 passed
- `test_w05c_agent_follow_validation.js`: 16/16 passed
- `test_w05d_draft_validation.js`: 16/16 passed
- `test_w06b_cache_and_playback_validation.js`: 8/8 passed
- `test_w06d_followers_privacy_validation.js`: 5/5 passed
- `SafeHttpClientTest.php`: 11/11 passed
- `ScraperAndImportAuthorizationTest.php`: 5/5 passed
- `AgentFollowerPrivacyTest.php`: 2/2 passed
- **Total:** 104 / 104 tests passing.

---

## 12. Unknowns, Assumptions and Decisions Needed

- **Push Notifications in Production:** Push notification dispatch is gracefully guarded with `Schema::hasTable('users')` so that headless SQLite tests run cleanly while production MySQL/FCM dispatches alerts to admins.
- **Admin Configuration of Form Fields:** Dynamic form sections and fields are configured by administrators via the existing `BuilderVerificationFormSectionController` and `BuilderVerificationFormController` in `Ebroker-Admin`. If no sections have been configured by the admin yet, the API cleanly returns an empty array.

---

## 13. Recommendation

### **Recommendation: ALREADY COMPLETE**

Task **MB-01 / W07-R** is fully implemented, verified, tested, and documented. No additional code changes are required for MB-01.

### Recommended Next Step (Candidate for User Authorization)
According to the prioritized backlog (`eBroker-Web/audits/W04-onward/06-prioritized-backlog.md`), the next logical task in order is:
- **Task MB-02: Duplicate Route & Unused Code Cleanup** (P1)
  - Objective: Clean up duplicate API routes, unneeded test artifacts, and reconcile conflicting route definitions identified during the W04–W06 audit.

---
**MANDATORY AUDIT STOP:** No modifications to application code have been made in this audit turn. Awaiting user review and explicit authorization before proceeding to any subsequent task.
