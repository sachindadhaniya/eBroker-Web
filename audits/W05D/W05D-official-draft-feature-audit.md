# W05D — Official eBroker 1.8.0 Draft Feature Audit

## 1. Overview
In official eBroker 1.8.0, the "Save-as-Draft" feature allows authenticated users and agents to save partially completed property and project listings to the Laravel backend without publishing them to the public catalog. Saved drafts can be resumed, reviewed, updated, and ultimately graduated into published listings (either pending admin review or approved according to the auto-approve setting and user role).

---

## 2. Component-by-Component Audit

### A. Step Navigation & Step Completion Logic (`src/utils/draftStepHelper.js`)
- **`getFirstIncompletePropertyStep`**:
  Sequentially checks 7 steps:
  1. `categories`: Ensures valid category ID exists.
  2. `propertyDetails`: Checks title, price (numeric), currency ID, description, rent duration (if rent), and country required multilingual translation.
  3. `imagesVideo`: Checks that a title image exists (either newly uploaded or existing URL).
  4. `facilities`: Checks category parameters marked `is_required === 1`.
  5. `outdoorFacilities`: Checks outdoor facilities marked `is_required === 1`.
  6. `location`: Checks city, state, country, address, latitude, and longitude.
  7. `seoSettings`: If all prior steps are complete and listing is a draft (`isDraft === true`), returns `seoSettings` to allow the user to submit/activate it.
- **`getFirstIncompleteProjectStep`**:
  Sequentially checks 5 steps:
  1. `projectDetails`: Checks title, description, category ID, and required multilingual translation.
  2. `imagesVideo`: Checks title image exists.
  3. `location`: Checks city, state, country, address, latitude, and longitude.
  4. `floorDetails`: Checks floor plan titles and floor plan documents/images.
  5. `seoSettings`: If all prior steps are complete and listing is a draft, returns `seoSettings`.

### B. Property Creation & Editing (`AddProperty.jsx` & `EditProperty.jsx`)
- **Save as Draft Action**:
  - `handlePostProperty(null, { showSwal: false, isDraft: true })` or `handleEditProperty(null, { isDraft: true })`.
  - Appends `is_draft: true` into the payload sent to `postPropertyApi` / `updatePostPropertyApi`.
  - Sets button state `activeAction === "draft"` showing an inline spinner while disabling conflicting actions.
  - On success: displays toast `t("propertySavedAsDraft")` and navigates to the properties management page.
- **Draft Resumption & Graduation**:
  - `EditProperty.jsx` fetches the existing record and detects `isDraft = propertyData.request_status === "draft"`.
  - Runs `getFirstIncompletePropertyStep(...)` and sets the active tab to the first step requiring input.
  - When submitting from the final step (`seoSettings`), sends `is_draft: false`. The button displays `t("activateProperty")` when draft, or `t("updateProperty")` when editing an active listing.
  - Submitting sends the complete validated payload to `updatePostPropertyApi`. The backend validates the required fields, verifies package limits, and graduates the draft to `approved` or `pending`.

### C. Project Creation & Editing (`AddProject.jsx` & `EditProject.jsx`)
- **Save as Draft Action**:
  - `handlePostProject(null, { showSwal: false, isDraft: true })` or `handleUpdateProject({ isDraft: true })`.
  - Appends `is_draft: true` into the payload sent to `postProjectApi`.
  - When package limit check detects insufficient quota, users are given the option to save as draft before viewing subscription plans (`handleViewMorePlansWithDraft`).
- **Draft Resumption & Graduation**:
  - `EditProject.jsx` detects `isDraft = projectData.request_status === "draft"`.
  - Runs `getFirstIncompleteProjectStep(...)` and activates the first incomplete tab.
  - On the final step, submit button displays `t("activateProject")`. Submitting with `is_draft: false` graduates the project draft into `approved` or `pending`.

### D. Listings Tables & Dashboards (`AgentProperties.jsx`, `AgentProjects.jsx`, `UserListings.jsx`)
- **Status Filter**:
  The status dropdown includes `draft` (`<SelectItem value="draft">{t("draft")}</SelectItem>`), querying `getAddedPropertiesApi` / `getUserProjectsApi` with `request_status: "draft"`.
- **Status Toggle Switch**:
  Disabled for drafts: `disabled={elem?.request_status === "draft" || ...}` because drafts cannot be toggled active/inactive via the boolean toggle switch.
- **Action Menu**:
  - Edit opens the listing form where `draftStepHelper` automatically guides completion.
  - Delete deletes the draft record.
  - View preview opens the listing details in draft/pending preview mode (`AgentPropertyDetails.jsx` / `UserPropertyDetails.jsx`).

### E. Public Catalog Isolation
- Public listing endpoints, map searches, and sitemaps only select `request_status = 'approved'` and `status = 1`.
- Draft records are strictly quarantined from public visitors.
