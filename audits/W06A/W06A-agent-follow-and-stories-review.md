# TASK W06A — Agent Follow & Stories Integration Review

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Scope:** Review of Agent Follow (W05C) and Stories (W05A) features and cross-feature interaction.  
**Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Executive Summary

Milestones W05A and W05C introduced two engagement features into eBroker: ephemeral 24-hour Stories for listings/agents and the Agent Follow subscription system. Both features involve high-frequency user interactions, client-side optimistic state, and real-time counter tracking. This audit verifies their functional coexistence, security boundaries, and runtime resilience.

---

## 2. Agent Follow Verification

### 2.1 Follow / Unfollow Mechanics & State Isolation
- **Optimistic UI Execution (`src/hooks/useFollowAgent.js`)**:
  - Immediately flips `isFollowing` state and updates `followersCount` (+1 / -1).
  - Dispatches `toggleFollowAgentApi({ agent_id })`.
  - On error or failed API response, cleanly rolls back both `isFollowing` and `followersCount`, and triggers error toast notification.
- **Unauthenticated Visitor Gating**:
  - Unauthenticated users clicking the follow button are prompted with a SweetAlert2 modal redirecting to the login flow (`onRequireLogin`). No unauthenticated requests reach the network.
- **Self-Follow Prevention**:
  - **Backend Enforcement (`AgentApiController.php:412`)**:
    ```php
    if ($requestedAgentId === (int) $currentUser->id) {
        return ApiResponseService::validationError(trans('You cannot follow yourself'));
    }
    ```
  - **Frontend Enforcement (`FollowAgentButton.jsx:28`)**:
    ```javascript
    if (currentUserId != null && Number(currentUserId) === Number(agentId)) return null;
    ```
  - Also checked in `AgentProfileCard.jsx:47-51` via `isOwnProfile`. The follow button is completely hidden on the user's own profile.
- **Follower Count Consistency**:
  - `AgentProfileCard.jsx`, `AgentHorizontalCard.jsx`, and `OwnerDetailsCard.jsx` accurately receive initial follower counts from listing API responses and maintain sync through `useFollowAgent`.
  - In `useFollowAgent.js`, successful toggles invalidate queries for `["agentDetail"]`, `["getFollowingAgents"]`, and `["agentFollowers"]`.

### 2.2 Dashboard Views & Authorization
- **User Followings (`/user/followings`)**:
  - Displays paginated table of agents followed by the logged-in user.
  - Allows unfollowing with immediate table item removal and total decrement.
- **Agent Followers (`/agent/followers`)**:
  - Protected by `agent` role context and `auth:sanctum`.
  - Returns paginated list of customers following the agent.
- **Agent Dashboard Metric (`NewAgentDashboard.jsx`)**:


---

## 3. Stories System Verification

### 3.1 Fetching, Grouping & Expiry Lifecycle
- **24-Hour Expiry**:
  - Managed on backend via `Story::active()` scope (`created_at >= Carbon::now()->subHours(24)`).
  - Background cron command `stories:delete-expired` cleans expired media hourly.
- **Country Scoping**:
  - `StoryApiController@index` includes:
    ```php
    ->when($request->filled('country_id'), function ($q) use ($request) {
        $propertyIds = Property::where('country_id', $request->country_id)->pluck('id');
        $projectIds = Projects::where('country_id', $request->country_id)->pluck('id');
        ...
    ```
  - Stories automatically align with the active browsing country.
- **Agent Grouping**:
  - Stories are grouped by `agent_id` (admin stories under sentinel `0`), rendered as an avatar rail on listing pages (`StoriesRail.jsx`).

### 3.2 View Tracking & Duplicate Submission Prevention
- **Flush-on-Exit Mechanism (`StoryViewer.jsx`)**:
  - `StoryViewer.jsx` does not trigger a POST request on every individual slide transition.
  - Instead, `pendingViewRecordRef` tracks the furthest story viewed for the current agent.
  - When the user transitions to another agent or closes the viewer, `flushPendingViewRecord` sends a single consolidated `POST /api/story-view` for the furthest story.
  - The backend `recordView` method automatically backfills all prior unseen stories for that agent, preventing network congestion and duplicate view rows.
- **Guest Viewing Limit**:
  - Unauthenticated guests can view up to 5 stories (`guestViewCount >= 5`).
  - Upon reaching the limit, `isGuestLimitReached` displays a login prompt overlay, pausing timers and audio playback.

### 3.3 Identified Gap: Story Video Failure Handling
- **Defect Description**:
  - In `src/components/stories/StoryViewer.jsx` (lines 624–632):
    ```jsx
    <video
      ref={videoRef}
      src={currentStory?.media_url}
      autoPlay
      playsInline
      muted={muted}
      onLoadedMetadata={handleVideoMetadata}
      className={`w-full h-full object-contain ${isPremiumLocked ? "blur-xl scale-110" : ""}`}
    />
    ```
  - The `<video>` element lacks an `onError` event listener.
  - If a story video URL is broken, missing, blocked by CORS, or in an unsupported codec:
    1. `handleVideoMetadata` never fires.
    2. `videoDuration` remains `null`.
    3. The progress bar falls back to `(currentStory?.duration || 5) * 1000`, running a blank 5-second timer over an empty black box before auto-advancing.
    4. No error state or recovery action is presented to the user.
- **Severity**: **MEDIUM**.
- **Recommended Fix**: Add an `onError` handler to the `<video>` element that catches playback failures, displays a fallback "Video failed to load" notification or placeholder, and offers a button to skip to the next story immediately.

---

## 4. Cross-Feature Coexistence (Follow + Stories)

- **Redux State Isolation**:
  - `storiesSlice.js` manages stories exclusively under `state.stories`.
  - Country settings are managed under `state.CountrySettings`.
  - Follow state is managed via local hook state and TanStack Query cache (`["getFollowingAgents"]`, `["agentFollowers"]`).
  - Neither feature overwrites or conflicts with the other's state tree.
- **Navigation Coexistence**:
  - A user can view an agent's stories directly from the story rail, open their profile, follow the agent, and navigate to their listings without state corruption.

  - Integrates `AgentFollowersCard` querying total follower count on mount.
