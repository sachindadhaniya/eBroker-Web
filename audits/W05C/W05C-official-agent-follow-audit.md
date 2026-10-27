# TASK W05C — Official eBroker 1.8.0 Agent Follow Feature Audit

**Audit Date:** 2026-10-22  
**Task:** W05C — Official eBroker 1.8.0 Agent Follow Integration  
**Official Reference Codebase:** `D:\Project\real estate\code\updated_original\eBroker-Web-v1.8.0`  

---

## 1. Overview of Agent Follow Architecture in eBroker 1.8.0

In official eBroker 1.8.0, the Agent Follow feature provides a bi-directional relationship between users/clients and agents:
1. **Users/Clients:** Can follow or unfollow agents from agent profile cards, agent details pages, and property/project owner details cards. They can inspect and manage all followed agents under `/user/followings`.
2. **Agents:** Can monitor their follower count on their dashboard (`NewAgentDashboard.jsx` via `AgentFollowersCard`), and inspect the list of users following them at `/agent/followers`.

Unlike features requiring client-side persistent storage or heavy global state, the official follow implementation utilizes:
- Component-level state synchronization via the custom React hook `useFollowAgent`.
- Optimistic UI updates with instant state toggling and counter increment/decrement, reverting if the API returns an error or fails.
- Direct API client calls using `toggleFollowAgentApi`, `getFollowingAgentsApi`, and `getAgentFollowersApi`.
- Authentication gating using `useAuthStatus` and SweetAlert2 / LoginModal popups.

---

## 2. Inventory of Official Implementation Files

### 2.1 Hook: `src/hooks/useFollowAgent.js`
- Accepts: `agentId`, options `{ initialIsFollowing, initialFollowersCount, onRequireLogin }`.
- Returns: `{ isFollowing, followersCount, toggle, isLoading }`.
- Logic:
  - Initializes `isFollowing` and `followersCount` from props.
  - Re-syncs on props change (`useEffect` on `[agentId, initialIsFollowing, initialFollowersCount]`).
  - Gated by `isUserLoggedIn`. If unauthenticated, displays warning Swal and triggers `onRequireLogin?.()`.
  - Performs optimistic update: toggles `isFollowing` and increments/decrements `followersCount`.
  - Calls `toggleFollowAgentApi({ agent_id: agentId })`.
  - If response returns `error: false`, synchronizes with `res?.data?.is_following`.
  - If response returns error or throws, reverts state and counter, and toasts error message.

### 2.2 Component: `src/components/agent/FollowAgentButton.jsx`
- Reusable button component wrapping `useFollowAgent`.
- Props: `agentId`, `currentUserId`, `initialIsFollowing`, `initialFollowersCount`, `onRequireLogin`, `onFollowersCountChange`, `className`.
- Self-suppression:
  - If `agentId == null`, returns `null`.
  - If `currentUserId != null && Number(currentUserId) === Number(agentId)`, returns `null` (agents cannot follow themselves).
- Renders:
  - Unfollow state: `FiUserMinus` icon + "Unfollow" label with transparent background and brand border/color.
  - Follow state: `FiPlus` icon + "Follow" label with primary background and white text.

### 2.3 User Dashboard View: `src/components/user/UserFollowings.jsx`
- Route: `/user/followings` (rendered via `UserRoot.jsx` for tab `"followings"`).
- Fetches: `getFollowingAgentsApi({ limit, offset })`.
- Displays: Table of followed agents (`Avatar`, `Name`, `Action: Unfollow Button`).
- Pagination: `CustomPagination` using `total` count.
- Unfollow Action: Calls `toggleFollowAgentApi({ agent_id: agent?.is_admin ? 0 : agent?.id })`, filters item from list upon success and decrements total.

### 2.4 Agent Dashboard View: `src/components/agent/AgentFollowers.jsx`
- Route: `/agent/followers` (rendered via `AgentRoot.jsx` for tab `"followers"`).
- Fetches: `getAgentFollowersApi({ limit, offset })`.
- Displays: Table of followers (`# / ID`, `Avatar / Profile`, `Name`, `Email Link`).
- Pagination: `CustomPagination` using total count.

### 2.5 Agent Dashboard Card: `src/components/dashboard/AgentFollowersCard.jsx`
- Displayed on agent dashboard (`/agent/dashboard`).
- Shows follower count with `Users` icon.
- CTA button linking to `/agent/followers` ("View Followers").

### 2.6 Cards & Details Integration
- **`AgentProfileCard.jsx`:**
  - Follower pill badge: `<BiGroup /> {followersCount} {followersCount === 1 ? t("follower") : t("followers")}`.
  - Follow button: Overlaid on top right of card (grid) or right edge (list).
  - Self-check: Hidden when viewing own profile.
- **`AgentVerticleCard.jsx` / `AgentHorizontalCard.jsx`:**
  - Displays follower count pill.
  - Houses `FollowAgentButton` when viewing other agents.
- **`OwnerDetailsCard.jsx`:**
  - Displays `displayFollowersCount` badge alongside property and project counts.
  - Renders `FollowAgentButton` when the owner is an agent or admin (`isAgentOwner || isAdmin`) and `userCurrentId !== added_by`.

---

## 3. Endpoints & API Client Definitions

In `src/api/apiEndpoints.js`:
```javascript
export const TOGGLE_FOLLOW_AGENT = "toggle-follow-agent";
export const GET_FOLLOWING_AGENTS = "get-following-agents";
export const AGENT_FOLLOWERS = "agent-dashboard/followers";
```

In `src/api/apiRoutes.js`:
```javascript
export const toggleFollowAgentApi = async ({ agent_id }) => {
  const formData = createFilteredFormData({ agent_id });
  const res = await api.post(apiEndpoints.TOGGLE_FOLLOW_AGENT, formData);
  return res.data;
};

export const getFollowingAgentsApi = async ({ limit = "", offset = "" }) => {
  const params = getFilteredParams({ limit, offset });
  const res = await api.get(apiEndpoints.GET_FOLLOWING_AGENTS, { params });
  return res.data;
};

export const getAgentFollowersApi = async ({ limit = "", offset = "" }) => {
  const params = getFilteredParams({ limit, offset });
  const res = await api.get(apiEndpoints.AGENT_FOLLOWERS, { params });
  return res.data;
};
```
