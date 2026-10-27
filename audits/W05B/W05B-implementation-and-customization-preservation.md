# W05B IMPLEMENTATION AND CUSTOMIZATION PRESERVATION REPORT

## 1. Executive Summary

Task W05B integrated the official eBroker 1.8.0 Country and Currency functionality into the customized Next.js frontend (`mymodified/eBroker-Web`), while strictly preserving:
- All custom features (RERA certification fields & badges, Become Builder portal, Bulk CSV property/project import, Agent Watermark Manager, OpenStreetMap/Leaflet fallback, ImageWithPlaceholder, and dynamic SEO sitemap generation).
- The complete W05A Stories integration (rail, modal, viewer, Redux state, agent dashboard routes).
- Non-destructive pricing logic: Property listing prices retain their native currency code and symbol, ensuring no artificial currency conversion or arbitrary symbol relabeling occurs.
- Complete SSR and hydration safety across server and browser environments.

---

## 2. Inventory of Changes & Additions

### 2.1 Added Files
1. `src/redux/slices/countrySlice.js`
   - Redux slice maintaining `default_country`, `active_country`, `countries`, and `isCountryLoaded`.
   - Actions: `setCountries`, `setDefaultCountry`, `setActiveCountry`, `setIsCountryLoaded`.
2. `src/hooks/useActiveCountryId.js`
   - Safe client-side hook for retrieving the active country ID with hydration guard.
3. `src/hooks/useResolvedCountryId.js`
   - SSR/client universal hook resolving country ID from react-query cache, Cookies, or default fallback.
4. `src/hooks/useFormatPrice.js`
   - Universal hook binding formatted price output to active country settings without hydration mismatch.
5. `src/utils/listingCountryHelpers.js`
   - Utility extracting required language ID/code for properties based on target country.
6. `src/utils/listingCurrencyHelpers.js`
   - `getListingCurrencyCode(property)`: Extracts currency code from listing or nested `property_currency`, falling back safely.
   - `getListingCurrencySymbol(property)`: Extracts currency symbol from listing or nested `property_currency`, falling back safely.
7. `src/lib/siteQueries.js`
   - TanStack React Query definition functions for `countriesQueryDef`, `resolvedCountryIdQueryDef`, and `webSettingsQueryDef`.
8. `scripts/test_w05b_country_currency_validation.js`
   - Automated unit and integration test suite validating W05B contracts, formatting, RERA inputs, and regression checks.

### 2.2 Modified Files
1. `src/api/apiEndpoints.js`
   - Declared `GET_COUNTRIES = "get-countries"` and `GET_CURRENCIES = "get-currencies"`.
2. `src/api/apiRoutes.js`
   - Exported `getCountries({ id })` and `getCurrencies()`.
3. `src/api/axiosMiddleware.js`
   - Attached `X-Country-Id` request header retrieved dynamically from active country state/cookie.
4. `src/redux/rootReducer.js`
   - Registered `CountrySettings: countrySlice`.
5. `src/utils/helperFunction.js`
   - Enhanced `formatCompactMagnitude` for deterministic Indian numbering (`Cr`, `L`, `K`) vs International (`T`, `B`, `M`, `K`).
   - Updated `formatPriceAbbreviated` and `formatPriceAbbreviatedIndian` to accept `(price, currencyCode, currencySymbol, overrideSettings)`.
   - Exported `useFormatPriceAbbreviated`.
6. `src/utils/en.json`
   - Added translation keys: `selectCountry`, `listInCountry`, `currency`, `selectCurrency`, `countryChangeWarning`, `allCountries`.
7. `src/components/layout/Layout.jsx`
   - Dispatches initial country setup (`setCountries`, `setDefaultCountry`, `setIsCountryLoaded`) via `useQuery(countriesQueryDef)`.
8. `src/components/layout/Header.jsx`
   - Added desktop country selector dropdown with flags and active country badge.
   - Passed country props to `MobileMenu`.
9. `src/components/layout/MobileMenu.jsx`
   - Added responsive mobile country switcher accordion.
10. `src/components/reusable-components/add-property/PropertyDetailsTab.jsx`
    - Added "List in Country" dropdown selection.
    - Attached currency lookup via `getCurrencies`.
    - Preserved 100% of custom RERA certification fields (`certificationNumber`, `certificationStatus`, `certificationUrl`).
11. `src/components/reusable-components/add-project/ProjectDetailsTab.jsx`
    - Added "List in Country" dropdown selection.
    - Preserved 100% of custom RERA certification fields (`certificationNumber`, `certificationStatus`, `certificationUrl`).
12. `src/components/property-detail/PropertyInfoBanner.jsx`
    - Updated price display to use `getListingCurrencyCode(property)` and `getListingCurrencySymbol(property)`.
13. `src/components/cards/PropertyVerticalCard.jsx`
    - Updated price display to use listing currency helpers.
14. `src/components/cards/PropertyHorizontalCard.jsx`
    - Updated price display to use listing currency helpers.
15. `src/components/cards/FeaturedPropertyHorizontalCard.jsx`
    - Updated price display to use listing currency helpers.
16. `src/components/cards/MapPropertyCard.jsx`
    - Updated price display to use listing currency helpers.

---

## 3. Customization Preservation Matrix

| Custom Feature Area | Status | Verified In Source | Notes |
|:---|:---:|:---|:---|
| **RERA Certification** | PRESERVED | `PropertyDetailsTab.jsx`, `ProjectDetailsTab.jsx` | Certification number, status, and URL fields remain fully intact and operational. |
| **W05A Stories Feature** | PRESERVED | `StoryViewer.jsx`, `StoriesRail.jsx`, `AgentStories.jsx`, `storiesSlice.js` | Stories rail on property/project lists, viewer, agent stories management, and Redux slice 100% intact. |
| **Become Builder Portal** | PRESERVED | `src/pages/builder/`, `src/components/builder/` | Untouched; builder onboarding remains functional. |
| **Bulk CSV Import** | PRESERVED | `src/components/user/BulkImportModal.jsx` | Untouched; bulk CSV uploads remain functional. |
| **Agent Watermark Manager** | PRESERVED | `src/components/agent/AgentWatermarkModal.jsx` | Untouched; agent branding and watermark generation preserved. |
| **OpenStreetMap / Leaflet** | PRESERVED | `src/components/map/LeafletMap.jsx`, `MapPropertyCard.jsx` | Leaflet map fallback and map property cards remain fully operational. |
| **ImageWithPlaceholder** | PRESERVED | `src/components/image-with-placeholder/` | Image fallback handling intact; next.js image remote patterns preserved. |
| **Dynamic Sitemap Setup** | PRESERVED | `scripts/setup-sitemap.js`, `public/sitemap.xml` | Preserved sitemap generator logic. |

---

## 4. Currency & Pricing Integrity

1. **No Artificial Conversion**:
   Neither backend nor frontend provides currency conversion rates. Property values are stored in the listing's native currency. The frontend strictly displays properties in their listing currency rather than recalculating amounts against user-selected country currencies.
2. **Deterministic Formatting**:
   - For INR (`INR` or `₹`), prices >= 1 Crore (10,000,000) display as `Cr`, >= 1 Lakh (100,000) as `L`, and >= 1,000 as `K`.
   - For International currencies (`USD`, `EUR`, `GBP`, etc.), prices display using standard `T`, `B`, `M`, `K` suffixes.
   - Precision is locked deterministically via `formatCompactMagnitude`, preventing ICU locale mismatches between Node.js SSR and client browsers.
