# TASK W05B — Pre-Implementation Inventory

**Audit Date:** 2026-10-22  
**Task:** W05B — Official eBroker 1.8.0 Country & Currency Integration  
**Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  
**Integration Branch:** `feature/1.8.0-custom-integration`  
**HEAD Commit:** `2923e866721686015a7a3783d0b31c6eeb072922` (`initial`)  

---

## 1. Git & Working-Tree Baseline Inspection

### 1.1 Active Branch & HEAD
- **Branch:** `feature/1.8.0-custom-integration`
- **HEAD Commit:** `2923e866721686015a7a3783d0b31c6eeb072922`
- **Status:** Uncommitted working tree carrying cumulative improvements from W03, W04, and W05A tasks.

### 1.2 Working Tree Status Prior to W05B
```
 M next.config.js
 M package-lock.json
 M package.json
 D pages/sitemap.xml.js
 D pages/user/[...slug].jsx
 M public/sitemap.xml
 M src/api/apiEndpoints.js
 M src/api/apiRoutes.js
 M src/components/agent-layout/AgentSidebar.jsx
 M src/components/agent/AgentChat.jsx
 M src/components/agent/AgentRoot.jsx
 M src/components/cards/PremiumPropertyCard.jsx
 M src/components/image-with-placeholder/ImageWithPlaceholder.jsx
 M src/components/pagescomponents/PropertyList.jsx
 M src/components/project-listing/ProjectListing.jsx
 M src/redux/rootReducer.js
 M src/utils/en.json
 M src/utils/helperFunction.js
?? .env
?? .gitignore
?? .next/
?? __MACOSX/
?? out/
?? pages/.DS_Store
?? scripts/test_w05a_stories_validation.js
?? src/.DS_Store
?? src/assets/.DS_Store
?? src/components/.DS_Store
?? src/components/agent/.DS_Store
?? src/components/agent/AgentStories.jsx
?? src/components/modal/.DS_Store
?? src/components/pagescomponents/.DS_Store
?? src/components/reusable-components/.DS_Store
?? src/components/stories/
?? src/hooks/useSSRSafeIsRTL.js
?? src/lib/storiesQueries.js
?? src/redux/.DS_Store
?? src/redux/slices/storiesSlice.js
```

---

## 2. Disentanglement of Existing Changes by Task

| File Path | Attribution | Purpose / Content | Preservation Requirement |
| :--- | :--- | :--- | :--- |
| `next.config.js` | W04 | Allowed remote image hosts & CNAME handling | **MANDATORY**: Do not overwrite |
| `package.json` & `package-lock.json` | Baseline / W04 | Next.js 14.2.35 & React 18.3.1 pin | **MANDATORY**: No package upgrades |
| `src/components/image-with-placeholder/ImageWithPlaceholder.jsx` | W04 | Resilient image fallback & placeholder handling | **MANDATORY**: Preserve |
| `src/components/cards/PremiumPropertyCard.jsx` | Customization | RERA badge rendering & layout | **MANDATORY**: Preserve |
| `src/api/apiEndpoints.js` | W04 & W05A | Bulk import, watermark & story endpoints | **PRESERVE**: Append country endpoints |
| `src/api/apiRoutes.js` | W04 & W05A | Story API methods & verification routes | **PRESERVE**: Append country methods |
| `src/redux/rootReducer.js` | W05A | Registered `storiesSlice` | **PRESERVE**: Add `CountrySettings` |
| `src/components/stories/*` | W05A | Stories rail, viewer, modal, progress bar | **MANDATORY**: Zero regression |
| `src/redux/slices/storiesSlice.js` | W05A | Redux state for stories | **MANDATORY**: Zero regression |
| `src/lib/storiesQueries.js` | W05A | React Query definitions for stories | **MANDATORY**: Zero regression |
| `src/components/agent/AgentStories.jsx` | W05A | Agent stories management dashboard | **MANDATORY**: Zero regression |
| `src/hooks/useSSRSafeIsRTL.js` | W05A | SSR-safe RTL detection | **MANDATORY**: Preserve |
| `scripts/test_w05a_stories_validation.js` | W05A | 12-test validation suite | **MANDATORY**: Preserve |

---

## 3. Country & Currency Candidate Files to Add/Update

| Target File | Official Reference File | Action | Description / Responsibility |
| :--- | :--- | :--- | :--- |
| `src/redux/slices/countrySlice.js` | `src/redux/slices/countrySlice.js` | **ADD** | Redux slice for `CountrySettings` (`default_country`, `active_country`, `countries`, `isCountryLoaded`) |
| `src/redux/rootReducer.js` | `src/redux/rootReducer.js` | **UPDATE** | Register `CountrySettings: countrySlice` |
| `src/hooks/useFormatPrice.js` | `src/hooks/useFormatPrice.js` | **ADD** | Hook binding formatPrice to activeCountry and systemSettings |
| `src/hooks/useActiveCountryId.js` | `src/hooks/useActiveCountryId.js` | **ADD** | SSR-safe active country ID hook |
| `src/hooks/useResolvedCountryId.js` | `src/hooks/useResolvedCountryId.js` | **ADD** | SSR query / cookie resolver for country ID |
| `src/utils/listingCountryHelpers.js` | `src/utils/listingCountryHelpers.js` | **ADD** | Helpers for listing country language resolution |
| `src/utils/listingCurrencyHelpers.js` | `src/utils/listingCurrencyHelpers.js` | **ADD** | Resolvers for property currency code & symbol |
| `src/lib/siteQueries.js` | `src/lib/siteQueries.js` | **ADD/UPDATE** | Query definitions: `resolvedCountryIdQueryDef`, `countriesQueryDef` |
| `src/api/apiEndpoints.js` | `src/api/apiEndpoints.js` | **UPDATE** | Add `GET_COUNTRIES` and `GET_CURRENCIES` constants |
| `src/api/apiRoutes.js` | `src/api/apiRoutes.js` | **UPDATE** | Add `getCountries` and `getCurrencies` export functions |
| `src/api/axiosMiddleware.js` | `src/api/axiosMiddleware.js` | **UPDATE** | Request interceptor for `X-Country-Id` |
| `src/utils/helperFunction.js` | `src/utils/helperFunction.js` | **UPDATE** | Add deterministic `formatCompactMagnitude`, update `formatPriceAbbreviated` to accept currency parameters |
| `src/components/layout/Layout.jsx` | `src/components/layout/Layout.jsx` | **UPDATE** | Add `fetchCountries` query & Redux dispatches |
| `src/components/layout/Header.jsx` | `src/components/layout/Header.jsx` | **UPDATE** | Country switcher dropdown & cookie sync |
| `src/components/reusable-components/add-property/PropertyDetailsTab.jsx` | `src/components/reusable-components/add-property/PropertyDetailsTab.jsx` | **UPDATE** | "List in Country" and currency lock while preserving RERA |
| `src/components/reusable-components/add-project/ProjectDetailsTab.jsx` | `src/components/reusable-components/add-project/ProjectDetailsTab.jsx` | **UPDATE** | "List in Country" while preserving RERA |
| `src/utils/en.json` | `src/utils/en.json` | **UPDATE** | Add country and currency translation strings |
