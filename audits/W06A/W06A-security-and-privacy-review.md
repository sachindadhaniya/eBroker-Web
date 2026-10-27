# TASK W06A — Security & Privacy Review

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Scope:** Security boundaries, authorization models, IDOR vectors, token leaks, and privacy preservation.  
**Backend:** `D:\Project\real estate\code\mymodified\Ebroker-Admin` (Read Only)  
**Frontend:** `D:\Project\real estate\code\mymodified\eBroker-Web`  

---

## 1. Executive Summary

A comprehensive security and privacy audit was performed on the integrated frontend and its corresponding backend contracts. The evaluation verified strong object-level authorization across property and draft lifecycles, and confirmed that drafts remain strictly quarantined from public search engines and unauthenticated visitors.

However, the audit identified one **CRITICAL** vulnerability in the backend hybrid cloud storage driver (Telegram media URL generation exposing the Telegram Bot Token) and one **MEDIUM** privacy consideration in the agent followers dashboard API.

---

## 2. In-Depth Vulnerability Analysis

### 2.1 CRITICAL: Telegram Bot Token Exposure in Media URLs
- **Vulnerable Code**: `D:\Project\real estate\code\mymodified\Ebroker-Admin\app\Services\TelegramStorageService.php`, line 143:
  ```php
  public function getFileUrl(string $fileId): string
  {
      $client = new Client(['timeout' => 15, 'verify' => false]);
      $res = $client->request('GET', "https://api.telegram.org/bot{$this->botToken}/getFile?file_id={$fileId}");
      $data = json_decode((string)$res->getBody(), true);

      if (($data['ok'] ?? false) && !empty($data['result']['file_path'])) {
          return "https://api.telegram.org/file/bot{$this->botToken}/" . $data['result']['file_path'];
      }
      ...
  }
  ```
- **Context & Attack Vector**:
  - The application provides hybrid cloud storage offloading to Telegram channels via `TelegramStorageService`.
  - When an image or video is uploaded to Telegram storage, `getFileUrl` returns the direct Telegram CDN download URL.
  - Telegram's download URL structure requires the bot token in the URL path: `https://api.telegram.org/file/bot<BOT_TOKEN>/<path>`.
  - This URL is persisted into `propertys.title_image`, `property_images.image`, `projects.image`, and `stories.media_url`.
  - In `FileService::formatCnameUrl()` (line 255), external cloud URLs are preserved intact and returned directly to API callers:
    ```php
    // 3. For any external CDN (e.g. 99acres), cloud storage (Telegram, Google Drive, S3), preserve intact
    return $url;
    ```
  - When the frontend renders these images or fetches story listings, the raw Telegram Bot Token is delivered directly to the client browser in JSON payloads and HTML `<img>`/`<video>` `src` attributes.
- **Impact**:
  - Any regular website visitor or unauthenticated user inspecting network traffic or image sources can extract the production Telegram Bot Token.
  - An attacker possessing the bot token can read private channel messages, delete uploaded documents, spoof messages, or take over the bot.
- **Recommended Remediation (Backend)**:
  - Do not return `https://api.telegram.org/file/bot...` to API clients.


---

## 3. Authorization & Insecure Direct Object References (IDOR)

### 3.1 Property & Project Mutation Endpoints
- **Update Property (`PropertyApiController@update_post_property`)**:
  - Scope: `Property::where('added_by', $loggedInUserId)->find($id)`.
  - Result: **SECURE**. If a user submits an `id` belonging to another user, the query returns null and returns HTTP 422 `"Property not found"`.
  - Role verification: `$request->user_active_role !== $property->role_context` immediately blocks updates with an active role mismatch.
- **Update Project (`ProjectApiController@post_project`)**:
  - Scope: `Projects::where('added_by', $currentUserId)->find($request->id)`.
  - Result: **SECURE**. Cross-account project manipulation is strictly prohibited.
- **Listing Deletion**:
  - Verified that delete operations verify author ownership before unlinking media or deleting records.

### 3.2 Agent Follow Endpoint
- **Follow Mutation (`AgentApiController@toggleFollowAgent`)**:
  - Uses `Auth::user()->id` as the follower ID.
  - The client cannot forge who is following whom.
  - Self-follow is explicitly blocked on both backend and frontend.

---

## 4. Public Isolation of Draft Listings

- **Search & Catalog Endpoints**:
  - `GET /api/get-property-list`, `GET /api/get_property`, `GET /api/get-projects`, and `GET /api/get-properties-on-map` strictly apply `scopeOnlyActive()`.
  - Definition in `Property.php:564` and `Projects.php:236`:
    ```php
    public function scopeOnlyActive($query)
    {
        return $query->where(['status' => 1, 'request_status' => 'approved'])->where(...);
    }
    ```
  - Draft listings (`status: 0, request_status: 'draft'`) are 100% excluded from all public listings, search results, recommendations, and map queries.
- **Direct Slug Resolution**:
  - Navigating directly to `/property-details/[draft-slug]` queries `GET /api/get_property?slug_id=...`, which applies `scopeOnlyActive()`, returning 404 / empty data.
  - Drafts cannot be viewed by unauthorized users via URL guessing.
- **Sitemap Isolation**:
  - `scripts/sitemap-generator.js` fetches public catalog records via `get-property-list`.
  - Draft slugs are never written into `public/sitemap.xml`.

---

## 5. Privacy of Follower Information

- **Agent Followers Endpoint (`AgentApiController@getAgentDashboardFollowersData`)**:
  - Returns: `Customer::select('id', 'name', 'email', 'profile', 'slug_id')->whereIn('id', $followerIds)`.
  - Exposes follower **email addresses** to the followed agent via the dashboard table (`AgentFollowers.jsx:104`).
  - **Privacy Assessment**: While common in CRM/lead generation systems, users following an agent may not expect their registered email to be disclosed without an explicit lead inquiry.
  - **Classification**: **MEDIUM**.
  - **Mitigation Recommendation**: Ensure the platform's Privacy Policy explicitly discloses that following an agent makes user profile details and email visible to that agent, or mask the email (e.g. `u***@example.com`) unless an explicit inquiry/appointment is initiated.

---

## 6. Secret Tokens & Client Bundle Security

- Inspected `mymodified/eBroker-Web/.env` and compiled bundles:
  - No server secrets (JWT secret, database credentials, FCM service account keys) are present in the frontend repository or bundled into `.next/`.
  - All variables prefixed with `NEXT_PUBLIC_` are public identifiers (Firebase API key, Google Maps key, Web version).

  - Implement a backend streaming proxy route (e.g., `GET /api/media-proxy/{file_id}`) or utilize a dedicated media reverse proxy (e.g. Cloudflare Worker or CNAME proxy) that appends the bot token server-side without disclosing it to clients.
