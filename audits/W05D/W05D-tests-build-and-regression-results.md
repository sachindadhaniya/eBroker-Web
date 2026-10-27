# W05D — Tests, Build, and Regression Results

## 1. Automated Test Execution

### A. W05D Save-as-Draft Validation Suite (`scripts/test_w05d_draft_validation.js`)
- **Execution Command**: `node scripts/test_w05d_draft_validation.js`
- **Total Tests**: 16
- **Passed**: 16
- **Failed**: 0
- **Pass Rate**: 100%

#### Detailed Test Results:
1. `Draft API paths and payload handling in apiRoutes.js`: **PASS** — Confirms `postPropertyApi`, `updatePostPropertyApi`, `postProjectApi` support `is_draft`.
2. `Property draft creation parameter and FormData serialization`: **PASS** — Confirms `is_draft` defaults to false, is accepted as parameter, and serializes into FormData.
3. `Project draft creation parameter and FormData serialization`: **PASS** — Confirms `is_draft` defaults to false, is accepted as parameter, and serializes into FormData.
4. `Draft step determination unit test via draftStepHelper`: **PASS** — Validates `getFirstIncompletePropertyStep` across empty draft (returns `categories`), missing details (returns `propertyDetails`), and completed draft (returns `seoSettings`).
5. `Draft update passes record ID and update action`: **PASS** — Verifies `updatePostPropertyApi` and `postProjectApi` receive record ID, preventing duplicate record creation.
6. `Draft graduation and deletion workflows`: **PASS** — Verifies `activateProperty` / `activateProject` submit button text and delete endpoints.
7. `Draft isolation and ownership verification in controllers and components`: **PASS** — Verifies switch toggle is disabled for drafts and `activateListingApi` is not erroneously invoked on drafts.
8. `Draft validation and entered values preservation`: **PASS** — Verifies `handleSaveAsDraft` preserves user data without loss.
9. `Double submission lock via loader state and activeAction`: **PASS** — Confirms loaders disable duplicate clicks while in-flight.
10. `Loading states and error feedback`: **PASS** — Confirms toast notifications and localization strings for draft saving and activation.
11. `W05B Country & Currency fields preservation in draft APIs and forms`: **PASS** — Verifies `currency_id` and `country_id` serialization and `draftStepHelper` multilingual integration.
12. `W03 RERA certification fields preserved in draft APIs and forms`: **PASS** — Confirms `certification_number`, `certification_status`, `certification_url` preservation.
13. `W05A Stories components and routes regression`: **PASS** — Confirms all Stories components, hooks, and Redux slice remain intact.
14. `W05B Country/Currency hooks and components regression`: **PASS** — Confirms all Country/Currency helpers, hooks, and slices remain intact.
15. `W05C Agent Follow components and routes regression`: **PASS** — Confirms all Agent Follow components, hooks, and cards remain intact.
16. `SSR and static-export compatibility`: **PASS** — Confirms no browser-only globals at module scope.

---

## 2. Regression Test Suites Execution

1. **W05A Stories Suite**:
   - `node scripts/test_w05a_stories_validation.js`: **12 / 12 passed** (100%)
2. **W05B Country & Currency Suite**:
   - `node scripts/test_w05b_country_currency_validation.js`: **14 / 14 passed** (100%)
3. **W05C Agent Follow Suite**:
   - `node scripts/test_w05c_agent_follow_validation.js`: **16 / 16 passed** (100%)
4. **W05D Save-as-Draft Suite**:
   - `node scripts/test_w05d_draft_validation.js`: **16 / 16 passed** (100%)

**Total Regression & Verification Tests: 58 passed, 0 failed.**

---

## 3. Production Build Results (`npm run build`)
- **Command**: `npm run build` (`node scripts/setup-sitemap.js && next build`)
- **Compilation**: Compiled successfully.
- **Static Page Prerendering**: 36 / 36 routes generated as static content.
- **Exit Code**: 0 (Clean build, zero fatal errors).
