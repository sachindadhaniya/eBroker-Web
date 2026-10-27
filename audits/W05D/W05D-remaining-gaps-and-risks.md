# W05D — Remaining Gaps and Risks

## 1. Confirmed Facts & Implemented Functionality
1. **Server-Backed Draft Persistence**:
   - Both properties (`POST /api/post-property`, `POST /api/update-post-property`) and projects (`POST /api/post-project`) accept `is_draft: true` and persist partially completed records with `status = 0` and `request_status = 'draft'`.
   - Quota deduction is bypassed when saving as draft.
2. **Draft Resumption & Step Jumping**:
   - `draftStepHelper.js` analyzes draft records on edit and dynamically sets the active step to the first incomplete tab.
   - Multilingual requirements are respected based on the listing country (W05B).
3. **Draft Graduation**:
   - Submitting the final step with `is_draft: false` triggers draft graduation in the backend.
   - The backend validates all required listing fields, checks package quota, and transitions the listing to `approved` or `pending`.
4. **Draft Privacy**:
   - Public listing endpoints and sitemaps exclusively query `status = 1` and `request_status = 'approved'`, completely isolating drafts.
5. **Milestone Preservation**:
   - Country & Currency (W05B), Agent Follow (W05C), RERA fields (W03), Stories (W05A), and ImageWithPlaceholder (W04) remain completely intact with zero regressions across 58 automated tests.

---

## 2. Known Gaps & Technical Limitations

1. **Local Media Re-upload on Incomplete Drafts**:
   - If a draft is saved before image files (title image, gallery, 3D image, documents) are selected, those files must be uploaded before final activation.
   - This matches official eBroker 1.8.0 behavior (`draftRestored` string: *"Your property draft has been restored. Please re-upload any media files."*).
2. **Package Quota Enforcement on Activation**:
   - If a user attempts to activate/graduate a draft without active package quota, the backend will return a quota limit exceeded error. The user must purchase or renew an active subscription package before graduation can succeed.
3. **Live Environment Dependency**:
   - Verification was executed via static analysis, unit test suites, regression test suites, and production compilation (`npm run build`). Live network integration tests require an active local or staging Laravel backend with database connectivity.

---

## 3. Risks & Recommendations

| Risk | Severity | Mitigation |
|---|---|---|
| User attempts to activate draft without quota | Low | The UI displays clear toast errors from backend indicating package quota requirements. |
| Incomplete drafts activated without required fields | Low | Graduation via `updatePostPropertyApi` enforces full Laravel request validation; incomplete listings are rejected with descriptive field errors. |
| Country or currency lost during draft edit | Low | `listingCountry` is initialized from `propertyData.country_id` or `currency_id` upon loading draft, ensuring currency symbol and country selection remain preserved. |
