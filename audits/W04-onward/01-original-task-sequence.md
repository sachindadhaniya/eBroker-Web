# SQUARE29 / EBROKER — RECOVERED ORIGINAL TASK SEQUENCE FROM W04 ONWARD

**Auditor:** Senior Software Architect & Lead Full-Stack Code Auditor  
**Audit Target:** `D:\Project\real estate\code\mymodified`  
**Frontend Repository:** `eBroker-Web` (Next.js 14.2.35 / React 18.3.1)  
**Backend Repository:** `Ebroker-Admin` (Laravel 10.x / PHP 8.2.28)  
**Mobile Reference:** `ebroker-app-code` (Flutter / Dart)  
**Official Reference:** `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`  
**Audit Date:** October 22, 2026  
**Audit Scope:** W04 through W08, Custom Subsystems, and Wider Marketplace Capability Planning  

---

## 1. Executive Summary & Provenance of Task Definitions

The historical task sequence for upgrading eBroker to version 1.8.0 while preserving Square29 customizations was originally defined in **`D:\Project\real estate\code\audits\W00\W00-proposed-implementation-sequence.md`** (dated 2026-10-20), following the initial baseline discovery (`W00-web-baseline.md` and `W00-web-customization-register.md`).

However, as implementation progressed through W01, W02, W03, W04, and W05, the operational trajectory adapted:
1. **Milestones W01 through W03** established git baseline isolation, package dependency pinning, route deduplication, and initial RERA re-integration.
2. **Milestone W04** addressed Next.js image resilience and Scraper/CNAME host allowlisting.
3. **Milestone W05** was decomposed into four discrete feature integration tasks:
   - **W05A**: Stories feature integration (with subsequent review **W05A-R**).
   - **W05B**: Country and Currency feature integration.
   - **W05C**: Agent Follow system integration.
   - **W05D**: Save-as-Draft feature integration.
4. **Milestone W06** underwent a major scope shift:
   - In the original W00 plan, W06 was tentatively titled *"RERA & Government Certification Re-integration"*. However, because RERA fields had already been preserved during W03 and carried through W05A–W05D, W06 was reconstituted as an **end-to-end Cross-Feature Integration Audit and Release-Readiness Milestone**.
   - W06 was subsequently split into six subtasks: **W06A** (Full audit and vulnerability discovery), **W06B** (Country cache and story playback fixes), **W06C** (Telegram token security fix), **W06D** (Follower PII masking fix), **W06E** (Unified regression verification across 104 tests), and **W06F** (Final release-readiness verdict).
5. **Milestone W07** (*"Bulk Import, Watermark & Become Builder Safe Integration"*) was planned in W00, but was **skipped as a dedicated milestone** and treated as pre-existing code. As a result, critical endpoint misconfigurations in `BecomeBuilderForm.jsx` were left unaddressed.
6. **Milestone W08** (*"Full Build & Production Readiness Verification"*) was conceptually merged into W06E/W06F.

---

## 2. Master Recovered Task Sequence & Dependency Graph

```mermaid
graph TD
    W00[W00: Baseline Upgrade Strategy & Risk Register] --> W01[W01: Git State Sanitation & Baseline Isolation]
    W01 --> W02[W02: Package Pinning Next 14.2.35 & React 18.3.1]
    W02 --> W03[W03: Route Deduplication & RERA Baseline Preservation]
    W03 --> W04[W04: Next.js Image Config & Scraper/CNAME Hardening]
    
    W04 --> W05A[W05A: Official 1.8.0 Stories Feature Integration]
    W05A --> W05AR[W05A-R: Stories React Hooks & Media Safety Audit]
    W05AR --> W05B[W05B: Official 1.8.0 Country & Currency Integration]
    W05B --> W05C[W05C: Official 1.8.0 Agent Follow System Integration]
    W05C --> W05D[W05D: Official 1.8.0 Save-as-Draft Integration]
    
    W05D --> W06A[W06A: Cross-Feature Integration Audit & Inventory]
    W06A --> W06B[W06B: Country Cache Invalidation & Story Player Fallback]
    W06A --> W06C[W06C: Telegram Media Token Security Remediation]
    W06A --> W06D[W06D: Agent Followers Privacy & PII Minimization]
    
    W06B --> W06E[W06E: Cross-Feature Regression Verification - 104 Tests]
    W06C --> W06E
    W06D --> W06E
    W06E --> W06F[W06F: Release-Readiness Evaluation & Sign-off]
    
    W00 -.->|Planned in W00, Skipped in Execution| W07[W07: Bulk Import, Watermark & Become Builder Safe Integration]
    W00 -.->|Planned in W00, Merged into W06F| W08[W08: Full Build & Production Readiness Verification]
    
    W06F --> POST_W06[Post-W06 Marketplace Development Phase]
    W07 -.->|Outstanding Unresolved Scope| POST_W06
```

---

## 3. Detailed Recovered Task Definitions from W04 Onward

### TASK W04: Next.js Image Configuration & Scraper/CNAME Hardening
- **Original Objective:** Prevent runtime crashes when rendering scraped properties, Telegram/Google Drive images, or custom media CNAME domains. Establish image fallback mechanisms and configure Next.js remote patterns.
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (lines 57–66), `audits/W04/W04-media-source-inventory.md`, `audits/W04/W04-build-and-regression-results.md`.
- **Target Files:**
  - `next.config.js`: Dynamic appending of `NEXT_PUBLIC_MEDIA_CNAME_DOMAIN` and `NEXT_PUBLIC_API_URL` to `remotePatterns`.
  - `src/components/image-with-placeholder/ImageWithPlaceholder.jsx`: Dynamic source validation (`isValidSrc`), base64 support, loop-safe fallback handler.
- **Dependencies:** Task W02 (Package Pinning).
- **Execution Date:** 2026-10-21.
- **Original Subtasks Identified:**
  - `W04.1`: Inventory all external media hostnames from scraper console and seed data.
  - `W04.2`: Update `next.config.js` with 8 HTTPS hostnames + local patterns + dynamic env hooks.
  - `W04.3`: Rewrite `ImageWithPlaceholder.jsx` to eliminate infinite error loops and sanitize protocols.
  - `W04.4`: Validate static (`NEXT_PUBLIC_SEO=false`) and dynamic (`NEXT_PUBLIC_SEO=true`) modes.
  - `W04.5`: Run canonical production build verification.
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W05A: Official eBroker 1.8.0 Stories Feature Integration
- **Original Objective:** Port and integrate the official eBroker 1.8.0 Stories rail, fullscreen viewer, agent story upload modal, and story-view tracking analytics into `eBroker-Web` while preserving custom components and fixing the upstream React Rules of Hooks violation in `StoryViewer.jsx`.
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (lines 69–73), `audits/W05A/W05A-official-stories-implementation-audit.md`, `audits/W05A/W05A-remaining-issues.md`.
- **Target Files:**
  - `src/components/stories/StoriesRail.jsx`, `StoryViewer.jsx`, `StoryViewerModal.jsx`, `AddStoryModal.jsx`.
  - `src/redux/slices/storiesSlice.js`, `src/lib/storiesQueries.js`.
  - `src/components/agent/AgentStories.jsx`.
  - `scripts/test_w05a_stories_validation.js`.
- **Dependencies:** Tasks W03, W04.
- **Execution Date:** 2026-10-22 (Early morning session).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W05A-R: Independent Review of Stories Integration
- **Original Objective:** Perform an independent, read-only architectural audit of the W05A Stories integration to verify React Rules of Hooks compliance, resource cleanup, backend API contract alignment, media security, and absence of regressions.
- **Source of Objective:** `audits/W05A-R/W05A-R-final-verdict.md`, `audits/W05A-R/W05A-R-stories-hooks-and-lifecycle.md`.
- **Key Finding:** Identified that all 39 hooks execute unconditionally before early returns, resolving the official vendor hook bug; verified 12/12 passing tests and successful production build.
- **Dependencies:** Task W05A.
- **Execution Date:** 2026-10-22.
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W05B: Official eBroker 1.8.0 Country & Currency Integration
- **Original Objective:** Port multi-country and multi-currency support from official 1.8.0. Connect `GET /api/get-countries` and `GET /api/get-currencies`. Inject `X-Country-Id` in `axiosMiddleware`. Implement country selection in header and mobile drawer. Preserve native listing currency symbols with deterministic Indian numbering (`Cr`/`L`/`K`).
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (lines 73–74), `audits/W05B/W05B-official-country-currency-feature-audit.md`, `audits/W05B/W05B-final-summary.md`.
- **Target Files:**
  - `src/redux/slices/countrySlice.js`, `src/lib/siteQueries.js`.
  - `src/hooks/useFormatPrice.js`, `useActiveCountryId.js`, `useResolvedCountryId.js`.
  - `src/utils/listingCountryHelpers.js`, `listingCurrencyHelpers.js`.
  - `src/components/layout/Header.jsx`, `MobileMenu.jsx`, `Layout.jsx`.
  - `src/utils/helperFunction.js` (`formatCompactMagnitude`).
  - `scripts/test_w05b_country_currency_validation.js`.
- **Dependencies:** Task W05A.
- **Execution Date:** 2026-10-22 (Midday session).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W05C: Official eBroker 1.8.0 Agent Follow System Integration
- **Original Objective:** Integrate the official 1.8.0 Agent Follow mechanism into the customized frontend. Implement optimistic follow/unfollow toggle with rollback, self-follow suppression, user followings dashboard (`/user/followings`), agent followers dashboard (`/agent/followers`), and summary metric card (`AgentFollowersCard.jsx`).
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (line 74), `audits/W05C/W05C-official-agent-follow-audit.md`, `audits/W05C/W05C-final-summary.md`.
- **Target Files:**
  - `src/hooks/useFollowAgent.js`, `src/components/agent/FollowAgentButton.jsx`.
  - `src/components/user/UserFollowings.jsx`, `src/components/agent/AgentFollowers.jsx`.
  - `src/components/dashboard/AgentFollowersCard.jsx`, `src/components/agent/NewAgentDashboard.jsx`.
  - Card integrations: `AgentProfileCard.jsx`, `AgentHorizontalCard.jsx`, `OwnerDetailsCard.jsx`.
  - `scripts/test_w05c_agent_follow_validation.js`.
- **Dependencies:** Task W05B.
- **Execution Date:** 2026-10-22 (Afternoon session).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W05D: Official eBroker 1.8.0 Save-as-Draft Integration
- **Original Objective:** Port Save-as-Draft functionality for properties and projects. Port `draftStepHelper.js` to dynamically determine the first incomplete wizard step with multilingual country field support. Extend `apiRoutes.js` and `apiEndpoints.js` to serialize `is_draft`. Implement draft resumption and graduation (`is_draft: false`) in edit forms, and eliminate listing activation crashes on drafts.
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (line 75), `audits/W05D/W05D-official-draft-feature-audit.md`, `audits/W05D/W05D-final-summary.md`.
- **Target Files:**
  - `src/utils/draftStepHelper.js`.
  - `src/api/apiRoutes.js` (`postPropertyApi`, `updatePostPropertyApi`, `postProjectApi`).
  - `src/components/agent/property/AddProperty.jsx`, `EditProperty.jsx`.
  - `src/components/agent/project/AddProject.jsx`, `EditProject.jsx`.
  - `src/components/agent/AgentProperties.jsx`, `AgentProjects.jsx`, `UserListings.jsx`.
  - `scripts/test_w05d_draft_validation.js`.
- **Dependencies:** Tasks W05B, W05C.
- **Execution Date:** 2026-10-22 (Late afternoon session).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06A: Cross-Feature Integration Audit & Repository Inventory
- **Original Objective:** Conduct an exhaustive, non-destructive audit across all customized subsystems (W03, W04, W05A, W05B, W05C, W05D). Disentangle modified files, assess backend API contract symmetry, test IDOR/ownership controls, and produce a prioritized risk register.
- **Source of Objective:** `eBroker-Web/audits/W06A/W06A-repository-and-milestone-inventory.md`, `W06A-prioritized-findings.md`, `W06A-final-verdict.md`.
- **Outcome:** Issued a **CONDITIONALLY APPROVED** verdict. Flagged 1 Critical security vulnerability (`SEC-01`: Telegram bot token exposure in media URLs), 1 High privacy issue (`PRIV-01`: Agent follower email exposure), 2 High integration issues (`INT-01`: Homepage React Query country key collision, `INT-02`: Listing catalog country reaction), and 1 Medium UX issue (`UX-01`: Story video playback freeze on error).
- **Dependencies:** Milestone W05.
- **Execution Date:** 2026-10-22 (18:11 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06B: Multi-Country Cache Invalidation & Story Playback Remediation
- **Original Objective:** Remediate `INT-01`, `INT-02`, and `UX-01` identified in W06A:
  1. Add `activeCountryId` to cache keys for all 7 homepage queries in `Home.jsx`.
  2. Invalidate homepage and story queries in `Header.jsx` upon country switch.
  3. Include `activeCountryId` in fetch effects of `PropertyList.jsx` and `ProjectListing.jsx`.
  4. Add `onError={handleVideoError}` and fallback UI with "Next Story" skip button in `StoryViewer.jsx`.
- **Source of Objective:** `eBroker-Web/audits/W06B/W06B-country-cache-and-story-playback.md`.
- **Target Files:**
  - `src/components/home/Home.jsx`, `src/components/layout/Header.jsx`.
  - `src/components/pagescomponents/PropertyList.jsx`, `src/components/project-listing/ProjectListing.jsx`.
  - `src/components/stories/StoryViewer.jsx`, `src/utils/en.json`.
  - `scripts/test_w06b_cache_and_playback_validation.js`.
- **Dependencies:** Task W06A.
- **Execution Date:** 2026-10-22 (18:34 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06C: Telegram Media Token Security Remediation (SEC-01)
- **Original Objective:** Eliminate critical administrative Telegram bot token leakage in public media URLs generated by `TelegramStorageService.php`.
- **Source of Objective:** `eBroker-Web/audits/W06C/W06C-telegram-media-token-security.md`.
- **Target Files:**
  - `Ebroker-Admin/app/Services/TelegramStorageService.php`: Redesigned `getFileUrl()` to return `/api/telegram-media/{fileId}`. Implemented disk-cached streaming proxy (`storage/app/telegram_cache/`).
  - `Ebroker-Admin/app/Http/Controllers/Api/TelegramMediaApiController.php`: Validates fileId format, blocks directory traversal and arbitrary URLs.
  - `Ebroker-Admin/app/Services/FileService.php`: Redacts bot token from legacy database URLs.
  - `Ebroker-Admin/tests/Feature/Security/TelegramMediaSecurityTest.php`.
- **Dependencies:** Task W06A.
- **Execution Date:** 2026-10-22 (18:47 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06D: Agent Followers Privacy & PII Minimization (PRIV-01)
- **Original Objective:** Remediate unnecessary PII exposure in `/api/agent-dashboard/followers` where raw customer email addresses were delivered to agents.
- **Source of Objective:** `eBroker-Web/audits/W06D/W06D-agent-followers-privacy.md`.
- **Target Files:**
  - `Ebroker-Admin/app/Services/HelperService.php`: Added `maskEmail(?string $email): string`.
  - `Ebroker-Admin/app/Http/Controllers/Api/AgentApiController.php`: Applied email masking in `getAgentDashboardFollowersData`.
  - `eBroker-Web/src/components/agent/AgentFollowers.jsx`: Renders monospaced privacy badge for masked emails.
  - `Ebroker-Admin/tests/Feature/Security/AgentFollowerPrivacyTest.php`.
  - `eBroker-Web/scripts/test_w06d_followers_privacy_validation.js`.
- **Dependencies:** Task W06A.
- **Execution Date:** 2026-10-22 (19:01 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06E: Cross-Feature Regression Testing (Unified 104 Tests)
- **Original Objective:** Execute full regression verification across all 14 subsystem integration areas spanning frontend, backend, and cross-platform mobile contracts.
- **Source of Objective:** `eBroker-Web/audits/W06E/W06E-cross-feature-regression-testing.md`.
- **Verification Evidence:**
  - Frontend: 71 / 71 tests passed (W05A, W05B, W05C, W05D, W06B, W06D).
  - Backend: 33 / 33 security/unit tests passed.
  - Linting: `npx next lint` passed with 0 errors.
- **Dependencies:** Tasks W06B, W06C, W06D.
- **Execution Date:** 2026-10-22 (19:03 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W06F: Final Release-Readiness Evaluation & Sign-off
- **Original Objective:** Produce an executive evaluation determining whether the integrated 1.8.0 core codebase is structurally sound, secure, privacy-compliant, and production-ready.
- **Source of Objective:** `eBroker-Web/audits/W06F/W06F-release-readiness-audit.md`.
- **Verdict:** **APPROVED FOR RELEASE** (for the 1.8.0 upgrade milestone).
- **Dependencies:** Task W06E.
- **Execution Date:** 2026-10-22 (19:05 local time).
- **Status:** `VERIFIED_COMPLETE`.

---

### TASK W07: Bulk Import, Watermark & Become Builder Safe Integration
- **Original Objective:** Re-add bulk import API methods, verify `AgentWatermarkSettings.jsx` API connections to backend, and update `BecomeBuilderForm.jsx` to query `get_user_verification_form` or gracefully navigate to `/become-agent`.
- **Source of Objective:** `D:\Project\real estate\code\audits\W00\W00-proposed-implementation-sequence.md` (lines 97–105).
- **Discovered Status:** `PARTIALLY_COMPLETE` / `SKIPPED_AS_DEDICATED_MILESTONE`.
- **Detailed Findings:**
  1. `bulkImportPropertiesApi`, `bulkImportProjectsApi`, and `downloadImportTemplateApi` were added to `src/api/apiRoutes.js` and wired to `UserImport.jsx`. Backend endpoints exist in `routes/api.php` lines 129–131.
  2. `getAgentWatermarkSettingsApi` and `updateAgentWatermarkSettingsApi` were added to `src/api/apiRoutes.js` and connected to `AgentWatermarkSettings.jsx`. Backend endpoints exist in `routes/api.php` lines 171–172.
  3. **INCOMPLETE / BROKEN:** `BecomeBuilderForm.jsx` calls `getBuilderVerificationFormApi` which queries `apiEndpoints.GET_BUILDER_VERIFICATION_FORM` (`"get-builder-verification-form"`). However, the Laravel backend `routes/api.php` has no route for `get-builder-verification-form`. The actual backend endpoint is `get_user_verification_form` (with `form_type = 'become_builder'`). This leaves Become Builder dynamic form loading broken at runtime.
- **Status:** `PARTIALLY_COMPLETE` (with an active API route mismatch).

---

### TASK W08: Full Build & Production Readiness Verification
- **Original Objective:** Run production build, verify static generation, SSR pages, sitemap generation, and ensure zero ESLint errors.
- **Source of Objective:** `W00-proposed-implementation-sequence.md` (lines 108–116).
- **Discovered Status:** Merged into W06E and W06F. Production build passes with Exit Code 0 across 36 static routes, and `npx next lint` passes with 0 errors.
- **Status:** `VERIFIED_COMPLETE` (as part of W06F).

---

## 4. Documentation Gaps & Chronological Discrepancies

1. **Absence of Dedicated W07 Audit Folder:** There is no `audits/W07` directory in either `d:\Project\real estate\code\audits` or `eBroker-Web\audits`. The task was never formally executed or signed off as an independent milestone.
2. **Re-purposing of Milestone W06:** In `W00-proposed-implementation-sequence.md`, W06 was defined as *"RERA & Government Certification Re-integration"*. When the codebase was reviewed in W06A, auditors noted that RERA fields were already present in `PropertyDetailsTab.jsx` and `ProjectDetailsTab.jsx` from earlier work. Consequently, W06 was re-purposed as the 1.8.0 Cross-Feature Integration Audit. No formal revision document was logged explaining this re-assignment.
3. **Misleading "Release-Readiness" Scope:** The title of report `W06F-release-readiness-audit.md` states *"APPROVED FOR PRODUCTION RELEASE"*. While accurate for the narrow scope of the official 1.8.0 core feature port (Stories, Country/Currency, Follow, Drafts), this verdict has frequently been misconstrued as signaling that the entire Square29 marketplace product roadmap is finished. In reality, large swathes of marketplace capabilities (builder inventory hierarchies, leads management, localized portals, commercial real-estate parameters) remain to be developed.
