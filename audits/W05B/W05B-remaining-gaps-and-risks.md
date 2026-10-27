# W05B REMAINING GAPS AND RISKS REPORT

## 1. Identified Architecture & Backend Gaps

### 1.1 Absence of Live Currency Conversion
- **Fact**: Neither Laravel backend (`mymodified/Ebroker-Admin`) nor official 1.8.0 frontend contains an exchange-rate table, conversion formula, or currency conversion API endpoint.
- **Contract Impact**: Properties and projects are saved with a single `currency_id` (or inherited default system currency).
- **Mitigation Implemented**: The frontend strictly retains the listing's native currency symbol and formatting (`getListingCurrencyCode`, `getListingCurrencySymbol`). Selecting a different country in the header filters properties by `country_id` (via `X-Country-Id` and `country_id` query param) but does NOT artificially convert prices or re-label INR listings with `$` or `€` symbols.

### 1.2 Multi-Language vs Multi-Country Coupling
- **Fact**: In the backend `countries` table, each country defines a foreign key `language_id`. When switching countries, the official 1.8.0 behavior synchronizes the active language to the country's default language.
- **Contract Impact**: If a visitor changes their country, the language changes accordingly unless overridden.
- **Mitigation Implemented**: Frontend follows official eBroker 1.8.0 design while preserving user manual language overrides stored in cookies.

### 1.3 Out-of-Scope Items Maintained
- **Agent Follow / Unfollow**: Out of scope for W05B; postponed to Task W05C.
- **Save-as-Draft**: Out of scope for W05B; postponed to Task W05D.
- **Flutter App**: Kept completely untouched in `mymodified/ebroker-app-code`.
- **Backend Admin Code**: Kept completely untouched and read-only in `mymodified/Ebroker-Admin`.

---

## 2. Risk Assessment & Mitigations

| Risk | Severity | Mitigation |
|:---|:---:|:---|
| **SSR / Hydration Mismatch** | High | Resolved by `useActiveCountryId` and deterministic `formatCompactMagnitude` replacing non-deterministic Intl number formats during SSR. |
| **Silent Price Distortion** | Critical | Avoided by displaying listing-stored currencies rather than converting numbers with fictional exchange rates. |
| **RERA Certification Loss** | Critical | RERA inputs (`certificationNumber`, `certificationStatus`, `certificationUrl`) verified and protected in both `PropertyDetailsTab` and `ProjectDetailsTab`. |
| **W05A Stories Regression** | High | Stories suite (`test_w05a_stories_validation.js`) executed and verified at 12/12 passing. |
| **Build Mutation on Working Tree** | Medium | Sitemap backups maintained before build invocation; verified non-destructive static export. |

---

## 3. Operational Recommendations

1. **Backend Database Seeding**: Ensure the production Laravel backend has active entries in `countries` and `currencies` tables with valid `symbol` and `code` values.
2. **CDN / Caching Headers**: Configure Cloudflare or Nginx reverse proxies to pass the `X-Country-Id` request header to Next.js SSR to enable regional caching.
