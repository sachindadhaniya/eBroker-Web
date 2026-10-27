# W05D — Pre-Implementation Inventory & Safety Record

## 1. Safety & Repository Status
- **Platform**: win32 (Windows PowerShell)
- **Working Tree**: `D:\Project\real estate\code\mymodified\eBroker-Web`
- **Active Git Branch**: `feature/1.8.0-custom-integration`
- **Official 1.8.0 Reference (Read Only)**: `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`
- **Laravel Backend Reference (Read Only)**: `D:\Project\real estate\code\mymodified\Ebroker-Admin`
- **Flutter App Code (Read Only)**: `D:\Project\real estate\code\mymodified\ebroker-app-code`

### Pre-Implementation Git Status
The repository was verified prior to making any W05D edits:
- Modified files from prior uncommitted working tree (W05A, W05B, W05C, W04, W03):
  `next.config.js`, `package.json`, `package-lock.json`, `public/sitemap.xml`,
  `src/api/apiEndpoints.js`, `src/api/apiRoutes.js`, `src/api/axiosMiddleware.js`,
  `src/components/agent-layout/AgentSidebar.jsx`, `src/components/agent/AgentChat.jsx`,
  `src/components/agent/AgentRoot.jsx`, `src/components/agent/NewAgentDashboard.jsx`,
  `src/components/cards/*`, `src/components/image-with-placeholder/ImageWithPlaceholder.jsx`,
  `src/components/layout/*`, `src/components/owner-details-card/OwnerDetailsCard.jsx`,
  `src/components/pagescomponents/PropertyList.jsx`, `src/components/project-listing/ProjectListing.jsx`,
  `src/components/property-detail/PropertyInfoBanner.jsx`,
  `src/components/reusable-components/add-project/ProjectDetailsTab.jsx`,
  `src/components/reusable-components/add-property/PropertyDetailsTab.jsx`,
  `src/components/user/UserRoot.jsx`, `src/components/user/UserSideBar.jsx`,
  `src/redux/rootReducer.js`, `src/utils/en.json`, `src/utils/helperFunction.js`.
- Untracked files (W05A, W05B, W05C scripts, components, hooks, slices):
  `scripts/test_w05a_stories_validation.js`, `scripts/test_w05b_country_currency_validation.js`,
  `scripts/test_w05c_agent_follow_validation.js`, `src/components/agent/AgentFollowers.jsx`,
  `src/components/agent/AgentStories.jsx`, `src/components/agent/FollowAgentButton.jsx`,
  `src/components/dashboard/AgentFollowersCard.jsx`, `src/components/stories/*`,
  `src/components/user/UserFollowings.jsx`, `src/hooks/useActiveCountryId.js`,
  `src/hooks/useFollowAgent.js`, `src/hooks/useFormatPrice.js`, `src/hooks/useResolvedCountryId.js`,
  `src/hooks/useSSRSafeIsRTL.js`, `src/lib/*`, `src/redux/slices/*`, `src/utils/listingCountryHelpers.js`,
  `src/utils/listingCurrencyHelpers.js`, `audits/W05A/*`, `audits/W05B/*`, `audits/W05C/*`.

---

## 2. Pre-Implementation Feature Inventory

| File | Component / Role | Upstream 1.8.0 Status | `mymodified` Status | Target Action |
|---|---|---|---|---|
| `src/utils/draftStepHelper.js` | Determines first incomplete step for Property / Project drafts | Exists in 1.8.0 | **Missing** | Create file, integrate with `listingCountryHelpers` (W05B) |
| `src/components/modal/DraftFoundDialog.jsx` | Dialog alerting user of unfinished draft | Exists in 1.8.0 | Present | Keep intact |
| `src/api/apiRoutes.js` | API client: `postPropertyApi`, `updatePostPropertyApi`, `postProjectApi` | Has `is_draft`, `currency_id`, `country_id` | `updatePostPropertyApi` lacks `is_draft`, `currency_id`, `country_id`. `postPropertyApi` lacks `currency_id`, `country_id` | Update parameter handling & FormData while strictly preserving RERA fields |
| `src/components/agent/property/AddProperty.jsx` | Property creation form | Has save-as-draft, multi-step validation | Save-as-draft only on SEO tab, missing `country_id` | Add Save as Draft across steps, pass `currency_id`, `country_id`, `is_draft: true` |
| `src/components/agent/property/EditProperty.jsx` | Property edit form | Uses `getFirstIncompletePropertyStep`, graduates draft via `updatePostPropertyApi` | Calling `activateListingApi` (fails on drafts); lacks `draftStepHelper` | Add `getFirstIncompletePropertyStep`, draft graduation via `updatePostPropertyApi(is_draft: false)`, Save as Draft |
| `src/components/agent/project/AddProject.jsx` | Project creation form | Save-as-draft, view-plans draft dialog | Save-as-draft only on SEO tab, missing `country_id` | Ensure Save as Draft action, pass `country_id`, preserve RERA fields |
| `src/components/agent/project/EditProject.jsx` | Project edit form | Uses `getFirstIncompleteProjectStep`, graduates draft via `postProjectApi` | Calling `activateListingApi` (fails on drafts); lacks `draftStepHelper` | Add `getFirstIncompleteProjectStep`, draft graduation via `postProjectApi(is_draft: false)`, Save as Draft |
| `src/components/agent/AgentProperties.jsx` | Agent properties table | Filters by `draft`, toggle disabled for drafts | Has draft filter/disabled switch, but checkmark calls `activateListingApi` | Fix checkmark to route to edit/activate flow rather than crashing |
| `src/components/agent/AgentProjects.jsx` | Agent projects table | Filters by `draft`, toggle disabled for drafts | Has draft filter/disabled switch, but checkmark calls `activateListingApi` | Fix checkmark to route to edit/activate flow rather than crashing |
| `src/components/user/UserListings.jsx` | User listings dashboard | Displays user's properties & projects | Has draft switch disabled, checkmark calls `activateListingApi` | Fix checkmark to route to edit/activate flow rather than crashing |
| `src/utils/en.json` | Localization strings | Contains draft keys | Most keys present | Ensure all draft translation keys exist |

---

## 3. Strict Safety Invariants
1. No branch switching, no reset, no clean, no destructive operations.
2. No modification to `Ebroker-Admin` (backend) or `ebroker-app-code` (Flutter).
3. Preserve all existing uncommitted files and previous milestone features (W03 RERA, W04 Images, W05A Stories, W05B Country/Currency, W05C Agent Follow).
