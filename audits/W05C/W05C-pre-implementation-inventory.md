# TASK W05C — Pre-Implementation Inventory

**Audit Date:** 2026-10-22  
**Task:** W05C — Official eBroker 1.8.0 Agent Follow Integration  
**Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  
**Backend:** `D:\Project\real estate\code\mymodified\Ebroker-Admin`  
**Official Reference:** `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`  

---

## 1. Git & Working-Tree Baseline Inspection

### 1.1 Working Tree Status Prior to W05C
The customized codebase contains cumulative integrations from previous milestones:
- **W03:** Custom project/property listings, agent card layouts, appointment system, and translation frameworks.
- **W04:** Next.js 14.2.35 pin, remote image hostname flexibility in `next.config.js`, watermark settings, builder verification forms, sitemap generation, and image fallback handling.
- **W05A:** Stories feature (StoriesRail, StoryViewer, StoryProgress, AgentStories, `storiesSlice`, `storiesQueries.js`).
- **W05B:** Country & Currency feature (`countrySlice`, `useFormatPrice`, `useActiveCountryId`, `useResolvedCountryId`, `listingCountryHelpers`, `listingCurrencyHelpers`, `resolvedCountryIdQueryDef`, `countriesQueryDef`, `X-Country-Id` axios middleware, and country switcher in Header/Layout).

### 1.2 Disentanglement of Existing Changes by Task

| File / Component | Attribution | Status / Content | Preservation Requirement |
| :--- | :--- | :--- | :--- |
| `next.config.js` | W04 | Allowed image hostnames & build configuration | **MANDATORY**: Do not touch |
| `package.json` | Baseline / W04 | Next.js 14.2.35 & React 18.3.1 pin | **MANDATORY**: No modifications |
| `src/redux/rootReducer.js` | W05A / W05B | Registered `stories` and `CountrySettings` | **MANDATORY**: Preserve existing slices |
| `src/redux/slices/storiesSlice.js` | W05A | Redux store for agent stories | **MANDATORY**: Preserve |
| `src/redux/slices/countrySlice.js` | W05B | Redux store for country settings | **MANDATORY**: Preserve |
| `src/components/stories/*` | W05A | Stories UI components | **MANDATORY**: Zero regression |
| `src/components/layout/Header.jsx` | W05B | Country dropdown and switch logic | **MANDATORY**: Preserve |
| `src/components/cards/PremiumPropertyCard.jsx` | Customization | RERA badge rendering & layout | **MANDATORY**: Preserve |
| `src/components/cards/AgentHorizontalCard.jsx` | Customization | Agent profile horizontal banner presentation | **PRESERVE**: Augment with Follow button & count |
| `src/components/cards/AgentProfileCard.jsx` | Customization | Grid agent card presentation | **PRESERVE**: Augment with Follow button & count |
| `src/components/owner-details-card/OwnerDetailsCard.jsx` | Customization | Property & Project details agent card | **PRESERVE**: Augment with Follow button & count |

---

## 2. Follow-Related Feature Inventory in Modified Codebase

Prior to W05C:
1. **API Endpoints (`src/api/apiEndpoints.js`):** Missing `TOGGLE_FOLLOW_AGENT`, `GET_FOLLOWING_AGENTS`, and `AGENT_FOLLOWERS`.
2. **API Routes (`src/api/apiRoutes.js`):** Missing `toggleFollowAgentApi`, `getFollowingAgentsApi`, and `getAgentFollowersApi`.
3. **Hooks (`src/hooks/`):** Missing `useFollowAgent.js`.
4. **Follow Button Component:** Missing `src/components/agent/FollowAgentButton.jsx`.
5. **User Followings View:** Missing `src/components/user/UserFollowings.jsx` and route mapping in `UserRoot.jsx` / `UserSideBar.jsx`.
6. **Agent Followers View:** Missing `src/components/agent/AgentFollowers.jsx` and route mapping in `AgentRoot.jsx` / `AgentSidebar.jsx`.
7. **Agent Dashboard Card:** Missing `src/components/dashboard/AgentFollowersCard.jsx` and dashboard summary integration in `NewAgentDashboard.jsx`.
8. **Translations (`src/utils/en.json`):** Missing `follow`, `unfollow`, `followers`, `follower`, `followings`, `myFollowers`, `viewFollowers`, `totalFollowers`, `followersCtaDesc`, `noFollowingsFoundTitle`, and `noFollowingsFoundDescription`.

---

## 3. Scope of Implementation for W05C

1. Create `src/hooks/useFollowAgent.js` with optimistic UI update, revert on failure, auth gate modal/swal prompt, and query invalidation.
2. Create `src/components/agent/FollowAgentButton.jsx` supporting styling, callbacks, and login redirects.
3. Create `src/components/user/UserFollowings.jsx` displaying followed agents table with pagination and unfollow action.
4. Create `src/components/agent/AgentFollowers.jsx` displaying agent followers table with pagination.
5. Create `src/components/dashboard/AgentFollowersCard.jsx` for agent dashboard metrics.
6. Wire API constants & client methods into `apiEndpoints.js` and `apiRoutes.js`.
7. Add missing English translation keys into `src/utils/en.json`.
8. Register `followings` in `UserSideBar.jsx` and `UserRoot.jsx`.
9. Register `myFollowers` in `AgentSidebar.jsx` and `AgentRoot.jsx`.
10. Integrate `AgentFollowersCard` and count fetch into `NewAgentDashboard.jsx`.
11. Integrate follow button and follower count badge into `AgentProfileCard.jsx`, `AgentHorizontalCard.jsx`, and `OwnerDetailsCard.jsx`.
12. Build and run validation test script `scripts/test_w05c_agent_follow_validation.js`.
