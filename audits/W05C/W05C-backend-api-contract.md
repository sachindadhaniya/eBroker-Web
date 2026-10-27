# TASK W05C — Backend API Contract Review

**Audit Date:** 2026-10-22  
**Task:** W05C — Official eBroker 1.8.0 Agent Follow Integration  
**Backend Reference Codebase:** `D:\Project\real estate\code\mymodified\Ebroker-Admin`  

---

## 1. Verified Endpoints & Signatures

### 1.1 Endpoint: `POST /api/toggle-follow-agent`

- **Route Definition:** `routes/api.php:91`
  ```php
  Route::post('toggle-follow-agent', [AgentApiController::class, 'toggleFollowAgent'])->name('toggle-follow-agent');
  ```
- **Controller Method:** `App\Http\Controllers\Api\AgentApiController@toggleFollowAgent` (`AgentApiController.php:672-740`)
- **HTTP Method:** `POST`
- **Middleware:** `auth:sanctum` (requires user to be authenticated with Sanctum token).
- **Parameters:**
  - `agent_id`: Optional if `agent_user_id` provided, integer/string. Validated as `required_without:agent_user_id`. (Sentinel `0` represents Admin).
  - `agent_user_id`: Optional if `agent_id` provided, integer/string. Validated as `required_without:agent_id`.
- **Validation & Business Logic:**
  - Maps `agent_id` or `agent_user_id` to actual agent/customer ID.
  - Sentinel `0` allowed for following/unfollowing admin.
  - Self-follow check: If `$targetAgentId == $currentUser->id`, returns validation error: `"You cannot follow yourself"`.
  - Non-agent follow check: If `$targetAgentId !== 0` and target user has `is_agent == 0`, returns validation error: `"This user is not an agent and cannot be followed"`.
  - Toggle action: Checks if `AgentFollow::where('user_id', $currentUser->id)->where('agent_id', $targetAgentId)->first()` exists.
    - If exists: deletes record and returns:
      `ApiResponseService::successResponse(trans('Agent unfollowed successfully'), ['is_following' => false])`.
    - If does not exist: creates record and returns:
      `ApiResponseService::successResponse(trans('Agent followed successfully'), ['is_following' => true])`.
- **Response Format:**
  - Follow: `{"error": false, "message": "Agent followed successfully", "data": {"is_following": true}}`
  - Unfollow: `{"error": false, "message": "Agent unfollowed successfully", "data": {"is_following": false}}`
  - Failure: `{"error": true, "message": "You cannot follow yourself"}`

---

### 1.2 Endpoint: `GET /api/get-following-agents`

- **Route Definition:** `routes/api.php:92`
  ```php
  Route::get('get-following-agents', [AgentApiController::class, 'getFollowingAgents'])->name('get-following-agents');
  ```
- **Controller Method:** `App\Http\Controllers\Api\AgentApiController@getFollowingAgents` (`AgentApiController.php:742-834`)
- **HTTP Method:** `GET`
- **Middleware:** `auth:sanctum`
- **Parameters:**
  - `limit`: Optional, integer `min:1|max:200`. Default 10.
  - `offset`: Optional, integer `min:0`. Default 0.
- **Query & Transformation:**
  - Fetches followed agent IDs from `AgentFollow::where('user_id', $currentUser->id)->pluck('agent_id')`.
  - Checks if sentinel `0` (Admin) is followed. If followed and `$offset == 0`, prepends admin agent entry to page 1.
  - Returns agent objects with fields:
    `id`, `name`, `email`, `profile`, `slug_id`, `is_agent`, `is_agent_verified`, `total_projects`, `total_properties`, `total_count`, `has_active_story`, `followers_count`.
- **Response Format:**
  ```json
  {
    "error": false,
    "message": "Data Fetched Successfully",
    "data": [
      {
        "id": 5,
        "name": "Jane Agent",
        "email": "jane@example.com",
        "profile": "https://...",
        "slug_id": "jane-agent",
        "is_agent": 1,
        "is_agent_verified": true,
        "total_projects": 3,
        "total_properties": 8,
        "total_count": 11,
        "has_active_story": false,
        "followers_count": 24
      }
    ],
    "total": 1,
    "code": 200
  }
  ```
  *(Note: Frontend must check `res?.total ?? res?.total_count ?? 0`).*

---

### 1.3 Endpoint: `GET /api/agent-dashboard/followers`

- **Route Definition:** `routes/api.php:184`
  ```php
  Route::get('followers', [AgentApiController::class, 'getAgentDashboardFollowersData'])->name('get-agent-dashboard-followers-data');
  ```
- **Controller Method:** `App\Http\Controllers\Api\AgentApiController@getAgentDashboardFollowersData` (`AgentApiController.php:1274-1310`)
- **HTTP Method:** `GET`
- **Middleware:** `auth:sanctum`, `agent`
- **Parameters:** `limit`, `offset`
- **Fields:** Returns array of followers `{ id, name, email, profile, slug_id }`.
- **Response Format:**
  ```json
  {
    "error": false,
    "message": "Data Fetched Successfully",
    "data": [
      {
        "id": 12,
        "name": "Client User",
        "email": "client@example.com",
        "profile": "https://...",
        "slug_id": "client-user"
      }
    ],
    "total": 1,
    "code": 200
  }
  ```

---

### 1.4 Agent Models & Attributes

- In `App\Models\Customer.php`:
  - `followers()`: `hasMany(AgentFollow::class, 'agent_id')`
  - `following()`: `hasMany(AgentFollow::class, 'user_id')`
  - `getIsFollowingAttribute()`: Returns boolean whether `Auth::user()` follows this customer.
  - `getFollowersCountAttribute()`: Returns follower count.
- In `GET /api/agent-list` and `GET /api/agent-properties`: Both return `is_following` and `followers_count`.
