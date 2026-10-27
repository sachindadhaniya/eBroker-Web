# TASK W05B — Official Country & Currency Feature Audit

**Audit Date:** 2026-10-22  
**Task:** W05B — Official eBroker 1.8.0 Country & Currency Integration  
**Official Reference:** `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`  
**Customized Frontend:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Feature Architecture in Official eBroker 1.8.0

In official eBroker 1.8.0, Country and Currency handling is implemented as an integrated locale-and-filtering mechanism:

1. **State Management**:
   - Redux Slice: `CountrySettings` (`src/redux/slices/countrySlice.js`)
   - State fields:
     - `default_country`: The primary default country returned by the backend.
     - `active_country`: Currently active selected country object (or `{ id: null, name: "All" }`).
     - `countries`: Array of active countries loaded from the API.
     - `isCountryLoaded`: Boolean indicating completion of the initial country fetch.
   - Root Reducer: Registered under key `CountrySettings`.

2. **Persistence & SSR Resolution**:
   - Active country ID is persisted in a browser cookie named `country_id` (expires in 365 days).
   - Selecting "All" removes the `country_id` cookie and sets `active_country = { id: null, name: "All" }`.
   - SSR/Hydration Safety: `useResolvedCountryId` queries `resolvedCountryIdQueryDef(Cookies.get("country_id") || null)`.
   - `useActiveCountryId`: Guards against hydration mismatches by returning `resolvedCountryId` during server rendering and first mount, then switching to Redux once mounted.

3. **HTTP Transport & Middleware**:
   - `src/api/axiosMiddleware.js`: Request interceptor injects header `X-Country-Id: <activeCountryId>` for all API requests where the header is not already explicitly set.
   - `src/api/serverApiClient.js`: Accepts `{ countryId }` parameter and adds `X-Country-Id` to server-side Axios calls during SSR.

4. **Currency Resolution & Pricing Display**:
   - In official 1.8.0, there is **no dynamic currency conversion** (no foreign exchange rates). A property listed in INR remains in INR; a property listed in USD remains in USD.
   - Each property carries its own `property_currency` object or flat `currency_code`/`currency_symbol` from the API.
   - `listingCurrencyHelpers.js`:
     - `getListingCurrencyCode(item)`: Resolves `item?.property_currency?.code || item?.currency_code`.
     - `getListingCurrencySymbol(item)`: Resolves `item?.property_currency?.symbol || item?.currency_symbol`.
   - `useFormatPrice.js`:
     - Binds `formatPrice` to the active country locale and SSR-consistent system settings.
     - `activeCountry` drives the suffix grouping (INR -> `L`/`Cr`, others -> `K`/`M`/`B`/`T`), while the currency symbol and amount stay the listing's own.
   - Deterministic Formatting:
     - `formatCompactMagnitude`: Avoids Node.js vs Browser ICU hydration mismatches by using explicit threshold calculations for `Cr`/`L`/`K` vs `T`/`B`/`M`/`K`.

5. **UI & Forms**:
   - `Header.jsx`: Desktop dropdown and mobile drawer country switchers.
   - `PropertyDetailsTab.jsx`: "List in Country" selector locks property `currency_id` to the country's currency.
   - `ProjectDetailsTab.jsx`: "List in Country" selector links project to country.

---

## 2. Feature Component Inventory

| File Path | Responsibility | Dependencies | API Endpoints | Backend Model / Controller | Status / Strategy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/redux/slices/countrySlice.js` | Manages country state (`default_country`, `active_country`, `countries`) | Redux Toolkit | None | `Country` model | **New**: Clean copy from 1.8.0 |
| `src/redux/rootReducer.js` | Registers `CountrySettings` slice | Redux | None | None | **Adaptation**: Register slice cleanly |
| `src/hooks/useFormatPrice.js` | Unified hook for price formatting | React Query, Redux | None | None | **New**: Clean copy from 1.8.0 |
| `src/hooks/useActiveCountryId.js` | Hydration-safe active country hook | React, Redux, React Query | None | None | **New**: Clean copy from 1.8.0 |
| `src/hooks/useResolvedCountryId.js` | Resolves country ID from SSR cache/cookie | React Query, js-cookie | None | None | **New**: Clean copy from 1.8.0 |
| `src/utils/listingCountryHelpers.js` | Resolves listing country required language | None | None | None | **New**: Clean copy from 1.8.0 |
| `src/utils/listingCurrencyHelpers.js` | Resolves listing currency code & symbol | None | None | `Currency` model | **New**: Clean copy from 1.8.0 |
| `src/lib/siteQueries.js` | Query defs for country ID and countries list | React Query | `GET /api/get-countries` | `SettingsApiController@getCountries` | **Adaptation**: Add country query defs |
| `src/api/apiEndpoints.js` | Declares API endpoint constants | None | `get-countries`, `get-currencies` | None | **Adaptation**: Append endpoints |
| `src/api/apiRoutes.js` | Defines API wrapper functions | Axios | `get-countries`, `get-currencies` | `SettingsApiController` | **Adaptation**: Export getCountries & getCurrencies |
| `src/api/axiosMiddleware.js` | Attaches `X-Country-Id` header | Axios, Redux | None | `CountryContextMiddleware` | **Adaptation**: Add header interceptor |
| `src/utils/helperFunction.js` | Price formatting & deterministic compact magnitude | Redux | None | None | **Adaptation**: Add formatCompactMagnitude & full param support |
| `src/components/layout/Layout.jsx` | Fetches countries on mount | React Query, Redux | `GET /api/get-countries` | `SettingsApiController@getCountries` | **Adaptation**: Add fetchCountries |
| `src/components/layout/Header.jsx` | Country switcher in navbar & mobile menu | Redux, js-cookie | None | None | **Adaptation**: Integrate country switcher |
| `src/components/reusable-components/add-property/PropertyDetailsTab.jsx` | "List in Country" and currency lock | React, Redux | `GET /api/get-currencies` | `SettingsApiController@getCurrencies` | **Adaptation**: Add country & currency lock, PRESERVE RERA |
| `src/components/reusable-components/add-project/ProjectDetailsTab.jsx` | "List in Country" selector | React, Redux | None | `Country` model | **Adaptation**: Add country selector, PRESERVE RERA |
| `src/utils/en.json` | English translation dictionary | None | None | None | **Adaptation**: Append country/currency keys |

---

## 3. Integration Risks & Mitigations

1. **Hydration Mismatches**:
   - *Risk*: Server has no access to client localStorage; if Redux is hydrated client-side with a selected country while server rendered "All", React throws hydration error #418/#423.
   - *Mitigation*: Official 1.8.0 uses `Cookies.get("country_id")` and `resolvedCountryIdQueryDef` coupled with `useActiveCountryId`. Server reads the cookie or starts null, keeping SSR and client first-render in lockstep.
2. **Currency Misrepresentation**:
   - *Risk*: A visitor selects "United States" and an Indian property listed at ₹50,00,000 is relabeled as $50,00,000 without exchange rate conversion.
   - *Mitigation*: Official 1.8.0 preserves each property's original listing currency (`getListingCurrencyCode(property)` and `getListingCurrencySymbol(property)`). Active country only influences compact suffixes (`Cr`/`L` for INR, `M`/`K` for USD) when appropriate.
3. **Overwriting Custom Features**:
   - *Risk*: Blending official `PropertyDetailsTab.jsx` might delete the custom RERA certification inputs.
   - *Mitigation*: Careful surgical insertion of the "List in Country" and currency display row, preserving the entire RERA certification container and its state handlers.
