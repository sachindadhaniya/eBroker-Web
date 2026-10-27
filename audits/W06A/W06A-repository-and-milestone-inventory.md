# TASK W06A — Repository & Milestone Inventory

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Audited Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  
**Active Git Branch:** `feature/1.8.0-custom-integration`  
**HEAD Commit:** `2923e866721686015a7a3783d0b31c6eeb072922` (`initial`)  
**Laravel Backend (Read Only):** `D:\Project\real estate\code\mymodified\Ebroker-Admin`  
**Official 1.8.0 Reference (Read Only):** `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`  
**Flutter Application (Untouched):** `D:\Project\real estate\code\mymodified\ebroker-app-code`  

---

## 1. Baseline Git & Working-Tree Inspection

A non-destructive pre-audit inspection verified the state of `mymodified/eBroker-Web`:
- **Active Branch**: `feature/1.8.0-custom-integration`
- **Tracking Branch**: `remotes/origin/main`
- **Working Tree State**: Uncommitted changes carrying cumulative implementations from milestones W03, W04, W05A, W05B, W05C, and W05D.
- **Git Safety Rule**: No branch switching, no reset, no clean, no discard, and no commits performed. All source files remained strictly read-only.

---

## 2. Milestone Disentanglement & Changed-File Inventory

The customized repository combines enhancements and official eBroker 1.8.0 ports across six distinct milestones. The following inventory attributes every modified and untracked file to its originating task.

### 2.1 Milestone W03: RERA Government Certification & Listing Customizations
- **`src/components/cards/PremiumPropertyCard.jsx`**: RERA verification badge rendering and customized card presentation.
- **`src/components/reusable-components/add-property/PropertyDetailsTab.jsx`**: Government certification inputs (`certification_number`, `certification_status`, `certification_url`).
- **`src/components/reusable-components/add-project/ProjectDetailsTab.jsx`**: Project certification inputs (`certification_number`, `certification_status`, `certification_url`).
- **`src/components/cards/AgentProfileCard.jsx`**, **`AgentHorizontalCard.jsx`**, **`OwnerDetailsCard.jsx`**: Custom agent layout, appointment booking modal triggers, and direct call/WhatsApp integration.

### 2.2 Milestone W04: Next.js 14 Build Pin, Remote Media Hosts & Image Resilience
- **`next.config.js`**: Pinned build configuration, remote image hostname flexibility (CNAME rewriting support, wildcard CDN hosts).
- **`package.json`** & **`package-lock.json`**: Explicit pin to Next.js `14.2.35` and React `18.3.1` to prevent upstream breaking changes.
- **`src/components/image-with-placeholder/ImageWithPlaceholder.jsx`**: Resilient image fallback wrapper preventing broken UI on missing media.
- **`public/sitemap.xml`** & **`scripts/setup-sitemap.js`**: Dynamic vs static sitemap generator switching script based on `NEXT_PUBLIC_SEO`.

### 2.3 Milestone W05A: Stories Feature
- **`src/components/stories/StoriesRail.jsx`**: Story avatar rail integrated into listing headers.
- **`src/components/stories/StoryViewer.jsx`**, **`StoryViewerModal.jsx`**: Fullscreen story viewer with touch/gesture navigation, 5-second slide timers, guest limit enforcement, and view tracking.
- **`src/components/stories/AddStoryModal.jsx`**: Story creation modal with client-side video trimming and thumbnail generator.
- **`src/components/stories/StoryProgress.jsx`**, **`StoryVideoPlayer.jsx`**, **`StoryItem.jsx`**: Story player subcomponents.
- **`src/redux/slices/storiesSlice.js`**: Redux state managing active stories, active agent, viewed overrides, and mute state.
- **`src/lib/storiesQueries.js`**: TanStack Query definitions for stories (`storiesQueryDef`).
- **`src/components/agent/AgentStories.jsx`**: Agent portal story management dashboard.
- **`src/hooks/useSSRSafeIsRTL.js`**: SSR-safe right-to-left layout detector.
- **`scripts/test_w05a_stories_validation.js`**: 12-test automated validation suite.



### 2.4 Milestone W05B: Country & Currency Feature
- **`src/redux/slices/countrySlice.js`**: Redux slice storing `default_country`, `active_country`, `countries`, and `isCountryLoaded`.
- **`src/hooks/useFormatPrice.js`**: Price formatting hook binding native listing currency symbol with active country suffix grouping (`Cr`/`L` vs `M`/`K`).
- **`src/hooks/useActiveCountryId.js`**: Hydration-safe client active country ID resolver.
- **`src/hooks/useResolvedCountryId.js`**: SSR cookie/cache country resolver.
- **`src/utils/listingCountryHelpers.js`**: Language requirement resolver per listing country.
- **`src/utils/listingCurrencyHelpers.js`**: Resolvers extracting currency code and symbol from listing payloads.
- **`src/lib/siteQueries.js`**: TanStack Query definitions (`countriesQueryDef`, `resolvedCountryIdQueryDef`).
- **`src/api/axiosMiddleware.js`**: Request interceptor attaching `X-Country-Id` header.
- **`src/components/layout/Header.jsx`** & **`MobileMenu.jsx`**: Country switcher dropdown with flag badges and cookie persistence.
- **`src/components/layout/Layout.jsx`**: Bootstraps country list on initial site render.
- **`src/utils/helperFunction.js`**: Deterministic `formatCompactMagnitude` function avoiding Node vs browser ICU mismatches.
- **`scripts/test_w05b_country_currency_validation.js`**: 14-test automated validation suite.

### 2.5 Milestone W05C: Agent Follow Feature
- **`src/hooks/useFollowAgent.js`**: Hook with optimistic UI updating, counter increment/decrement, rollback on failure, and SweetAlert2 auth prompt.
- **`src/components/agent/FollowAgentButton.jsx`**: Self-contained follow/unfollow button with self-follow suppression (`currentUserId === agentId`).
- **`src/components/user/UserFollowings.jsx`**: User dashboard view displaying followed agents list with unfollow action.
- **`src/components/agent/AgentFollowers.jsx`**: Agent dashboard view displaying agent's followers table.
- **`src/components/dashboard/AgentFollowersCard.jsx`**: Agent dashboard summary widget for total followers.
- **`src/components/agent/NewAgentDashboard.jsx`**: Integration of `AgentFollowersCard` into agent home.
- **`src/components/agent-layout/AgentSidebar.jsx`**, **`AgentRoot.jsx`**, **`UserSideBar.jsx`**, **`UserRoot.jsx`**: Navigation routes for `/agent/followers` and `/user/followings`.
- **`scripts/test_w05c_agent_follow_validation.js`**: 16-test automated validation suite.

### 2.6 Milestone W05D: Save-as-Draft Feature
- **`src/utils/draftStepHelper.js`**: Port of official 1.8.0 incomplete step determination engine (`getFirstIncompletePropertyStep`, `getFirstIncompleteProjectStep`) with multilingual country support.
- **`src/api/apiRoutes.js`**: Updated `postPropertyApi`, `updatePostPropertyApi`, `postProjectApi` to serialize `is_draft`, `currency_id`, `country_id`, and RERA fields into FormData.
- **`src/components/agent/property/AddProperty.jsx`**, **`EditProperty.jsx`**: Multi-step draft saving, step resumption, draft graduation (`is_draft: false`), and elimination of `activateListingApi` crash.
- **`src/components/agent/project/AddProject.jsx`**, **`EditProject.jsx`**: Project draft saving, step resumption, draft graduation, and country persistence.
- **`src/components/agent/AgentProperties.jsx`**, **`AgentProjects.jsx`**, **`UserListings.jsx`**: Draft filter dropdown and routing "Submit for Approval" checkmark directly to edit/graduation.
- **`scripts/test_w05d_draft_validation.js`**: 16-test automated validation suite.

### 2.7 Shared Core Infrastructure & Translations
- **`src/redux/rootReducer.js`**: Registers `stories: storiesReducer` and `CountrySettings: countrySlice`.
- **`src/api/apiEndpoints.js`**: Central repository for all REST endpoints across all milestones.
- **`src/utils/en.json`**: Localization dictionary containing draft, follow, stories, country, and currency keys.

---

## 3. Working Tree Integrity Summary

| Metric | Value |
|---|---|
| Total Tracked Modified Files | 40 files |
| Total Tracked Deleted Files | 2 files (`pages/sitemap.xml.js`, `pages/user/[...slug].jsx`) |
| Total Untracked Added Files / Scripts | 36 files |
| Total Automated Tests in Repository | 58 tests across 4 validation suites |
| Pre-Audit Working Tree Invariants | Maintained with zero modification |
