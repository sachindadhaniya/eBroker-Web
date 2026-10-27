# TASK W06B — Multi-Country Cache Invalidation & Story Playback Audit Report

**Audit Date**: October 22, 2026  
**Milestone**: W06B (Sprint 6 Frontend Hardening)  
**Status**: **PASS (APPROVED)**  
**Target Environment**: `eBroker-Web` (Next.js 14 / React 18)  
**Automated Test Suite**: `scripts/test_w06b_cache_and_playback_validation.js` (8/8 passed, 100%)  
**Full Regression**: 66 / 66 passing tests across W05A, W05B, W05C, W05D, and W06B.

---

## 1. Executive Summary

Task W06B addresses the high-priority cross-milestone integration issues identified in audit W06A:
1. **INT-01 (Homepage React Query Country Key Separation)**: TanStack React Query cache keys in `Home.jsx` previously omitted the active country ID, causing homepage sections to serve stale data from a previously selected country for up to 10 minutes.
2. **INT-02 (Catalog Listing Country Dropdown Reaction)**: `PropertyList.jsx` and `ProjectListing.jsx` fetch effects omitted `activeCountryId` in their React hook dependency arrays, requiring users to alter secondary filters or reload to see country-scoped results.
3. **UX-01 (Story Video Playback Error Handling)**: `<video>` in `StoryViewer.jsx` lacked an `onError` handler, causing broken or blocked video URLs to freeze on an uninformative black frame until the slide timer finished.

All three issues have been thoroughly resolved with zero regression to RERA fields, Save-as-Draft, Stories, Agent Follow, or Country/Currency architectures.

---

## 2. Key Code Changes

### 2.1 Homepage Country-Aware Query Cache Keys (`Home.jsx`)
- Integrated `useActiveCountryId()` into `Home.jsx`.
- Appended `activeCountryId || ""` to the cache keys of all 7 homepage queries:
  - `homepageSections`: `['homepageSections', activeLanguage, activeCountryId || ""]`
  - `homepagePropertySections`: `['homepagePropertySections', lat, lng, radius, isUserLoggedIn, activeLanguage, activeCountryId || ""]`
  - `homepageProjectSections`: `['homepageProjectSections', lat, lng, radius, activeLanguage, activeCountryId || ""]`
  - `homepageOtherSections`: `['homepageOtherSections', lat, lng, radius, isUserLoggedIn, activeLanguage, activeCountryId || ""]`
  - `homePageMap`: `['homePageMap', lat, lng, radius, activeLanguage, activeCountryId || ""]`
  - `homePageCities`: `['homePageCities', activeLanguage, activeCountryId || ""]`
  - `homeAdBanners`: `['homeAdBanners', activeCountryId || ""]`

### 2.2 Global Country Switching Cache Invalidation (`Header.jsx`)
- In `handleCountryChange(newCountry)`:
  - Invokes `queryClient.invalidateQueries` across all homepage section keys and stories queries (`stories`), triggering immediate background refetch when switching active country from either desktop or mobile navigation.

### 2.3 Listing Refresh on Country Change (`PropertyList.jsx` & `ProjectListing.jsx`)
- In `PropertyList.jsx`:
  - Imported `useActiveCountryId` and bound `const activeCountryId = useActiveCountryId();`.
  - Added `activeCountryId` to `fetchData` and `useEffect` dependency arrays (`[filters, router?.isReady, sortBy, activeCountryId]`).
- In `ProjectListing.jsx`:
  - Imported `useActiveCountryId` and bound `const activeCountryId = useActiveCountryId();`.
  - Added `activeCountryId` to `useEffect` dependency array (`[language, latitude, longitude, radius, filters, userData?.id, activeCountryId]`).

### 2.4 Story Video Player Error Handling & Graceful Fallback (`StoryViewer.jsx`)
- Introduced `hasVideoError` state in `StoryViewer.jsx`, reset on story transition (`currentStory?.id`, `activeStoryIndex`, `activeAgentId`).
- Added `onError={handleVideoError}` handler to the HTML5 `<video>` element.
- When an error occurs (such as unsupported codec, broken link, or network failure), rendered a prominent fallback UI inside the story viewport featuring:
  - An alert icon with subtle red halo.
  - Localized title (`videoPlaybackError`: "Video failed to play").
  - Localized subtitle (`videoPlaybackErrorDesc`: "This video could not be loaded or format is unsupported.").
  - Interactive "Next Story" (`skipToNext`) skip button invoking `handleNext()`.
- Added localized strings to `src/utils/en.json`.

---

## 3. Automated Test Evidence

```
======================================================
   Running W06B Cache & Playback Verification Suite   
======================================================

  [PASS] Test 1: Home.jsx imports and binds useActiveCountryId
  [PASS] Test 2: Home.jsx queryKeys include activeCountryId for country-scoped cache separation
  [PASS] Test 3: Header.jsx invalidates homepage and story queries on country change
  [PASS] Test 4: PropertyList.jsx binds useActiveCountryId and includes it in fetch effects
  [PASS] Test 5: ProjectListing.jsx binds useActiveCountryId and includes it in fetch effect
  [PASS] Test 6: StoryViewer.jsx implements video onError handling and fallback UI
  [PASS] Test 7: en.json contains video error translation keys and remains valid JSON
  [PASS] Test 8: Regression checks across previous milestones (W05A, W05B, W05C, W05D)
------------------------------------------------------
  Tests Passed: 8 / 8
------------------------------------------------------

ALL W06B VALIDATION CHECKS PASSED!
```

Full Regression Status:
- W05A Stories: 12 / 12 passed
- W05B Country & Currency: 14 / 14 passed
- W05C Agent Follow: 16 / 16 passed
- W05D Save-as-Draft: 16 / 16 passed
- W06B Cache & Playback: 8 / 8 passed
- **Total**: 66 / 66 passing tests (100% pass rate)
- Next.js Lint: 0 errors.

---

## 4. Verdict

**PASS (APPROVED)**. Milestone W06B meets all requirements and acceptance criteria.
