# W05D — Implementation & Customization Preservation Audit

## 1. Overview of Changes
Task W05D implemented the official eBroker 1.8.0 Save-as-Draft workflow into the customized Next.js frontend, maintaining strict alignment with the Laravel backend API contract while preserving all existing customizations.

### Files Created:
1. `src/utils/draftStepHelper.js`: Ported helper module determining the first incomplete step for Property (`getFirstIncompletePropertyStep`) and Project (`getFirstIncompleteProjectStep`) drafts with multilingual country requirements support.
2. `scripts/test_w05d_draft_validation.js`: Comprehensive 16-point automated test suite validating draft APIs, lifecycle, form initialization, graduation, security, and regression.
3. `audits/W05D/*.md`: Complete audit and verification reports.

### Files Modified:
1. `src/api/apiRoutes.js`:
   - Updated `postPropertyApi` signature and FormData serialization to include `currency_id`, `country_id`, and `is_draft`. Preserved all RERA parameters (`certification_number`, `certification_status`, `certification_url`).
   - Updated `updatePostPropertyApi` signature and FormData serialization to include `currency_id`, `country_id`, and `is_draft`. Preserved all RERA parameters.
   - Updated `postProjectApi` signature and FormData serialization to include `country_id` and `is_draft`. Preserved all RERA parameters.
2. `src/components/agent/property/EditProperty.jsx`:
   - Integrated `getFirstIncompletePropertyStep` to jump to the first incomplete step when loading a draft.
   - Restored saved `currency_id` and `country_id` from property data and country list.
   - Passed `listingCountry` and `setListingCountry` to `PropertyDetailsTab`.
   - Updated `handleEditProperty` to accept `{ isDraft = false }` and forward `is_draft: isDraft`, `currency_id`, `country_id`, and RERA fields to `updatePostPropertyApi`.
   - Replaced broken `activateListingApi` call on drafts with `handleEditProperty(null, { isDraft: false })` which properly graduates drafts via the verified backend contract.
   - Provided `handleSaveAsDraft={() => handleEditProperty(null, { isDraft: true })}` and dynamic button text `t("activateProperty")` / `t("updateProperty")`.
3. `src/components/agent/property/AddProperty.jsx`:
   - Wired `listingCountry` and `countries` selectors from Redux.
   - Passed `listingCountry` and `setListingCountry` to `PropertyDetailsTab`.
   - Forwarded `currency_id` and `country_id` in `handlePostProperty` payload.
4. `src/components/agent/project/EditProject.jsx`:
   - Integrated `getFirstIncompleteProjectStep` to jump to the first incomplete step on draft load.
   - Restored saved `country_id` from project data.
   - Passed `listingCountry` and `setListingCountry` to `ProjectDetailsTab`.
   - Updated `handleUpdateProject` to accept `{ isDraft = false }` and forward `is_draft: isDraft`, `country_id`, and RERA fields to `postProjectApi`.
   - Replaced broken `activateListingApi` call with `handleUpdateProject({ isDraft: false })` which graduates project drafts.
   - Provided `handleSaveAsDraft={() => handleUpdateProject({ isDraft: true })}` and dynamic button text `t("activateProject")` / `t("updateProject")`.
5. `src/components/agent/project/AddProject.jsx`:
   - Wired `listingCountry` and `countries` selectors.
   - Passed `listingCountry` and `setListingCountry` to `ProjectDetailsTab`.
   - Forwarded `country_id` in `handlePostProject` payload.
6. `src/components/agent/AgentProperties.jsx`:
   - Fixed `handleSubmitListingForApproval` to route drafts to edit/activate flow rather than crashing via `activateListingApi`.
7. `src/components/agent/AgentProjects.jsx`:
   - Fixed `handleSubmitListingForApproval` to route drafts to edit/activate flow.
8. `src/components/user/UserListings.jsx`:
   - Fixed `handleSubmitListingForApproval` to route drafts to edit/activate flow.
9. `src/utils/en.json`:
   - Verified draft keys and added `completeDraftToActivate`.

---

## 2. Milestone Preservation Verification

### A. W05B Country & Currency Preservation
- All forms (`AddProperty`, `EditProperty`, `AddProject`, `EditProject`) properly pass `listingCountry` and maintain native currency/country mappings.
- `apiRoutes.js` passes `currency_id` and `country_id` across `postPropertyApi`, `updatePostPropertyApi`, and `postProjectApi`.
- `draftStepHelper.js` explicitly checks multilingual country requirements via `getListingRequiredLanguage`.
- Existing `X-Country-Id` Axios middleware and country slice remain untouched and operational.

### B. W05C Agent Follow Preservation
- `src/hooks/useFollowAgent.js`, `src/components/agent/FollowAgentButton.jsx`, `UserFollowings.jsx`, `AgentFollowers.jsx`, and `AgentFollowersCard.jsx` are 100% untouched.
- Endpoints `TOGGLE_FOLLOW_AGENT`, `GET_FOLLOWING_AGENTS`, `GET_AGENT_FOLLOWERS` remain intact.

### C. W03 RERA Certification Preservation
- `certification_number`, `certification_status`, and `certification_url` remain present and submitted across `postPropertyApi`, `updatePostPropertyApi`, and `postProjectApi`.
- RERA badges and fields in `PropertyDetailsTab` and `ProjectDetailsTab` remain completely intact.

### D. W04 Images & W05A Stories Preservation
- `ImageWithPlaceholder` image policy and fallback handling remain intact.
- All W05A Stories components (`StoryRing`, `StoryViewerModal`, `StoryUploadModal`, `AgentStories`, etc.) and endpoints remain untouched.
