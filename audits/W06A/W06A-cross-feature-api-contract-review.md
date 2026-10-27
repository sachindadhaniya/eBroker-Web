# TASK W06A — Cross-Feature API Contract Review

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Scope:** Review of API contracts, middleware, state management, and backend implementations across all integrated features.  
**Backend Reference:** `D:\Project\real estate\code\mymodified\Ebroker-Admin` (Read Only)  
**Frontend Repository:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Executive Summary of Cross-Feature Contracts

Milestones W03, W04, W05A, W05B, W05C, and W05D integrated several interdependent capabilities into the eBroker frontend. This review examines how these systems communicate with the Laravel Sanctum backend, verify authorization boundaries, manage payload schemas, and prevent contract regressions.

---

## 2. Feature-by-Feature API & Middleware Contract Analysis

### 2.1 Country & Currency Integration

#### Backend Implementation:
- **Middleware**: `App\Http\Middleware\CountryContextMiddleware`
  - Captures `X-Country-Id` request header (sent from `src/api/axiosMiddleware.js`).
  - Merges into `$request->country_id` if numeric and `$request->country_id` was not already provided.
  - **Critical Invariant Verified**: An explicit `country_id` in the request body/FormData takes absolute precedence over `X-Country-Id`. On write endpoints (`post_property`, `update_post_property`, `post_project`), the listing's target country is never overwritten by the active browsing country.
- **Listing Retrieval Endpoints**:
  - `GET /api/get-property-list`: Uses `$propertyQuery->when($request->filled('country_id'), fn($q) => $q->where('country_id', $request->country_id))`.
  - `GET /api/get-projects`: Scoped by country when provided.
  - `GET /api/get-added-properties`: Intentionally does **not** scope by country, ensuring agents and users view all their inventory regardless of active browsing context.

#### Frontend Client Implementation:
- **Axios Interceptor (`src/api/axiosMiddleware.js`)**:
  - Reads Redux `CountrySettings.active_country.id`.
  - Injects header `X-Country-Id: <id>` unless explicitly set or falsy.
- **Listing Currency Helper (`src/utils/listingCurrencyHelpers.js`)**:
  - Reads `property_currency.code` / `property_currency.symbol` from backend responses, preserving native listing currencies.

---

### 2.2 Save-as-Draft & Listing Publication Workflows

#### Backend Contract:
- **`POST /api/post_property` & `POST /api/update_post_property`**:
  - **Draft Mode (`is_draft: true`)**:
    - Relaxes validation: `price`, `latitude`, `longitude`, `video_link` are optional.
    - Sets `request_status = 'draft'` and `status = 0`.
    - Skips package limit checks during drafting.
  - **Graduation Mode (`is_draft: false` or omitted)**:
    - Enforces strict validation: required coordinates, valid prices, mandatory translations.
    - Enforces package limit availability (`HelperService::checkPackageLimit()`).
    - Sets `request_status = 'approved'` (or `'pending'`) and `status = 1` (or `0`).
  - **Ownership & IDOR Protection**:
    - Lookups are strictly scoped: `Property::where('added_by', $loggedInUserId)->find($id)`.
    - Role validation: `if ($request->user_active_role !== $property->role_context) abort(422)`.
- **`POST /api/activate-listing` (`activateListingApi`)**:
  - Backend strictly rejects drafts: `"Drafted listings cannot be activated here. Please edit and submit the complete listing."`.
  - **Verified Frontend Port**: W05D successfully updated `AgentProperties.jsx`, `AgentProjects.jsx`, and `UserListings.jsx` to route "Submit for Approval" into the edit form rather than invoking `activateListingApi`.



### 2.3 Agent Follow Integration

#### Backend Contract:
- **`POST /api/toggle-follow-agent`**:
  - Controller: `AgentApiController@toggleFollowAgent`.
  - Middleware: `auth:sanctum`.
  - Input: `agent_id` (integer).
  - Self-Follow Prevention: `if ($requestedAgentId === (int) $currentUser->id) return validationError("You cannot follow yourself")`.
  - Admin Resolution: `agent_id: 0` or real admin `users.id` maps to admin sentinel `agent_id = 0`.
  - Idempotent Toggle: Creates or deletes `agent_follows` record, returning `{ is_following: true|false }`.
- **`GET /api/get-following-agents`**:
  - Returns paginated list of followed agents for authenticated user.
- **`GET /api/agent-dashboard/followers`**:
  - Middleware: `auth:sanctum`, `agent` role.
  - Returns paginated list of customers who follow the authenticated agent.

#### Frontend Client Implementation:
- **`src/hooks/useFollowAgent.js`**:
  - Optimistic UI counter update with error rollback.
  - SweetAlert2 modal for unauthenticated visitors.
  - Query cache invalidations: `["agentDetail"]`, `["getFollowingAgents"]`, `["agentFollowers"]`.
- **`src/components/agent/FollowAgentButton.jsx`**:
  - Suppresses rendering if `currentUserId === agentId`.

---

### 2.4 Stories Integration

#### Backend Contract:
- **`GET /api/get-stories`**:
  - Public endpoint with optional Sanctum authentication.
  - Automatically filters by `Story::active()` (24-hour lifetime).
  - Supports `country_id` filter (matching properties/projects belonging to active country).
  - Flags `is_seen` for authenticated users; returns `is_seen: false` for guests.
- **`POST /api/story-view`**:
  - Middleware: `auth:sanctum`.
  - Input: `story_id`. Upserts `story_views` and increments counter.

#### Frontend Client Implementation:
- **`src/components/stories/StoryViewer.jsx`**:
  - Guest viewing limit enforced at 5 stories.
  - Single view flush per agent visit (`flushPendingViewRecord`) to eliminate duplicate requests.
  - Handles hold-to-pause and left/right tap navigation.

---

## 3. Shared State & React Query Cache Evaluation

| Feature | State Mechanism | Query Keys | Identified Cross-Feature Risk |
|---|---|---|---|
| **Country** | Redux `CountrySettings` + Cookie | `["countries"]`, `["resolvedCountryId"]` | Homepage listings query key lacks country ID; stale listings can persist upon country switch |
| **Stories** | Redux `stories` + TanStack Query | `["stories", filters]` | Query cache properly invalidates on story upload |
| **Agent Follow** | Local Hook State + TanStack Query | `["getFollowingAgents"]`, `["agentFollowers"]` | Invalidation properly wired in `useFollowAgent.js` |
| **Save-as-Draft** | Form State + Direct API Mutation | `["userListings"]` | Re-fetches on route and tab change; draft state isolated from public catalog |

---

## 4. Cross-Feature API Parameter Naming Alignment

Inspected all API endpoint parameters across frontend clients and backend controllers:
- `country_id`: Consistently named across `post_property`, `update_post_property`, `post_project`, and `get-stories`.
- `currency_id`: Consistently named across property forms and `PropertyApiController`.
- `is_draft`: Boolean consistently parsed on backend (`$request->boolean('is_draft')`).
- `agent_id`: Used consistently in follow and story endpoints.
- `certification_number`, `certification_status`, `certification_url`: Custom RERA parameters strictly preserved across FormData serialization in `apiRoutes.js` and model `$fillable`.
