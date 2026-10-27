# TASK W06A — Save-as-Draft, Country & Currency Review

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Scope:** Deep dive into the coexistence of Save-as-Draft (W05D), Country & Currency (W05B), and RERA (W03).  
**Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Executive Summary

Milestone W05D integrated the official Save-as-Draft mechanism into property and project creation/edit workflows, while Milestone W05B introduced multi-country browsing and multi-currency presentation. This review evaluates whether drafts created under specific countries and currencies retain their integrity across revisions, whether price formatting remains consistent, and how the system responds to cross-country browsing transitions.

---

## 2. Detailed Technical Findings

### 2.1 Multi-Country Draft Creation & Restoration

#### Property Drafts:
- **Creation (`AddProperty.jsx`)**:
  - The form reads `activeCountry` from Redux (`state.CountrySettings.active_country`).
  - Upon selecting a country in `PropertyDetailsTab.jsx`, `listingCountry` is updated.
  - If the user saves the listing as a draft (`handlePostProperty(e, { isDraft: true })`), `country_id` and `currency_id` are explicitly serialized into `FormData`.
- **Restoration (`EditProperty.jsx`)**:
  - `EditProperty.jsx` fetches existing listing data via `getAddedPropertiesApi({ slug_id })`.
  - Lines 477–482 match the saved `propertyData.country_id` against the available `countries` array and populate `listingCountry`.
  - Saved `currency_id` is restored into `propertyFormData.currency_id`.
  - When saving updates (as draft or publishing), `country_id` and `currency_id` are preserved and re-sent to `updatePostPropertyApi`.

#### Project Drafts:
- **Creation & Restoration (`AddProject.jsx`, `EditProject.jsx`)**:
  - Project drafts preserve `country_id` through `projectFormData` and FormData serialization.
  - Restores `country_id` from `projectData.country_id` when loading an existing project draft in `EditProject.jsx`.

---

### 2.2 Multilingual Requirement Engine (`draftStepHelper.js`)

- `src/utils/draftStepHelper.js` determines the first incomplete step when resuming drafts.
- Integrates with `src/utils/listingCountryHelpers.js`:
  - Calls `getListingCountryLanguage(listingCountry, defaultLanguageCode)` to identify the mandatory translation language for the listing's chosen country.
  - Evaluates whether the required language's title and description are present before considering `propertyDetails` or `projectDetails` complete.
- **Coexistence Verification**:
  - An Indian listing requires English / Hindi translations as configured by backend country metadata.
  - A UAE listing requires Arabic translations if mapped.
  - Draft validation dynamically adapts based on the listing's target country, matching official eBroker 1.8.0 design.

---

### 2.3 RERA Government Certification Preservation in Drafts

- Government certification fields introduced in milestone W03 are fully preserved throughout the draft lifecycle:
  - `certification_number`: License or registration number.
  - `certification_status`: `'verified'`, `'unverified'`, `'pending'`, etc.
  - `certification_url`: External authority verification link.
- In `EditProperty.jsx` and `EditProject.jsx`:
  - Initial state restores `certificationNumber`, `certificationStatus`, `certificationUrl` from backend property/project payloads.
  - Saving as draft preserves these values in `FormData`.
  - Graduating a draft into publication includes all certification fields without data loss.

---

### 2.4 Currency Presentation & Formatting Determinism

- **Native Listing Currency Principle**:
  - The listing currency belongs to the property, not the browsing user.
  - `listingCurrencyHelpers.getListingCurrencyCode(item)` and `getListingCurrencySymbol(item)` resolve the listing's native currency symbol directly from `property_currency.symbol`.
  - **No Mathematical Conversion**: The system never applies invented exchange rates. A ₹50,00,000 listing in India is never converted into AED or USD when a user browses from another country.
- **Locale-Aware Suffix Grouping**:
  - `useFormatPrice.js` and `formatCompactMagnitude` (in `src/utils/helperFunction.js`) format magnitudes based on the active country's locale:
    - In India (INR context): Formats as `L` (Lakh) and `Cr` (Crore).
    - In International contexts: Formats as `K`, `M`, `B`, `T`.


---

## 3. Identified Cross-Feature Defect: Country-Switching Cache Invalidation

### 3.1 Defect Description
When a user switches the active browsing country using the country dropdown in `Header.jsx`:
1. `handleCountryChange` in `Header.jsx`:
   - Dispatches `setActiveCountry` to update Redux.
   - Updates the `country_id` cookie.
2. **Missing Component Effect Dependency**:
   - `src/components/pagescomponents/PropertyList.jsx` defines its fetch effect as:
     ```javascript
     useEffect(() => {
       if (router?.isReady) {
         fetchData(false, true);
       }
     }, [filters, router?.isReady, sortBy]);
     ```
   - Neither `activeCountry` nor `activeCountry.id` is included in the dependency array.
   - Consequently, switching the country while viewing `PropertyList.jsx` or `ProjectListing.jsx` **does not trigger a re-fetch**.
3. **TanStack Query Key Omission on Homepage**:
   - In `src/components/home/Home.jsx`:
     ```javascript
     const propertySectionsQuery = useQuery({
       queryKey: ['homepagePropertySections', homepageLocationParams.latitude || "", homepageLocationParams.longitude || "", homepageLocationParams.radius || "", isUserLoggedIn, activeLanguage],
       staleTime: 10 * 60 * 1000,
     });
     ```
   - The query key does not include `activeCountryId`.
   - Because `staleTime` is set to 10 minutes and `refetchOnWindowFocus` / `refetchOnMount` are disabled, switching countries does not invalidate or re-fetch homepage property sections. Stale properties from the prior country remain visible until the 10-minute cache expires or a full hard reload occurs.

### 3.2 Impact & Minimal Recommended Fix
- **Severity**: **HIGH** (Functional inconsistency for users browsing multiple countries).
- **Recommended Fix**:
  1. In `Header.jsx`, after updating `activeCountry`, invalidate relevant queries using `queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] })`, `queryClient.invalidateQueries({ queryKey: ['homepageProjectSections'] })`, etc.
  2. In `PropertyList.jsx` and `ProjectListing.jsx`, add `activeCountryId` to the query / fetch effect dependencies so switching the dropdown immediately retrieves listings for the selected country.

  - Deterministic calculations avoid Node.js SSR vs Browser ICU hydration mismatches.
