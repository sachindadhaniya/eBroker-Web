# TASK W06A — Prioritized Findings

**Audit Date:** 2026-10-22  
**Task:** W06A — eBroker 1.8.0 Cross-Feature Integration Audit  
**Classification System:** Critical, High, Medium, Low, Informational  

---

## 1. Summary Matrix of Findings

| ID | Title | Severity | Area | Target Component |
|---|---|---|---|---|
| **SEC-01** | Telegram Bot Token Exposure in Public Media URLs | **CRITICAL** | Security | Backend (`TelegramStorageService.php:143`) |
| **INT-01** | Missing Country Invalidation in Homepage React Query Caching | **HIGH** | Data Freshness | Frontend (`Home.jsx:205`) |
| **INT-02** | Listing Pages Lack Country Dependency in Fetch Effects | **HIGH** | Data Freshness | Frontend (`PropertyList.jsx:297`, `ProjectListing.jsx:162`) |
| **UX-01** | Story Video Player Missing `onError` Failure Handling | **MEDIUM** | User Experience | Frontend (`StoryViewer.jsx:624`) |
| **PRIV-01** | Agent Followers Table Discloses User Email Addresses | **MEDIUM** | Privacy | Backend (`AgentApiController.php:569`) & Frontend |
| **PERF-01** | Unoptimized `<img>` Element in AddStoryModal | **LOW** | Performance | Frontend (`AddStoryModal.jsx:1705`) |
| **INFO-01** | Automatic Deletion of `pages/sitemap.xml.js` in Static Mode | **INFORMATIONAL** | Build Process | Build Script (`scripts/setup-sitemap.js:256`) |
| **INFO-02** | Payload `country_id` Precedence in `CountryContextMiddleware` | **INFORMATIONAL** | API Middleware | Backend (`CountryContextMiddleware.php:28`) |

---

## 2. Detailed Findings Dossier

### Finding SEC-01: Telegram Bot Token Exposure in Public Media URLs
- **Severity**: **CRITICAL**
- **Affected File & Line**: `Ebroker-Admin/app/Services/TelegramStorageService.php`, line 143; `FileService.php`, line 255.
- **Supporting Evidence**:
  ```php
  // TelegramStorageService.php:143
  return "https://api.telegram.org/file/bot{$this->botToken}/" . $data['result']['file_path'];
  ```
  `FileService::formatCnameUrl` line 255 explicitly leaves cloud URLs intact:
  ```php
  // 3. For any external CDN (e.g. 99acres), cloud storage (Telegram, Google Drive, S3), preserve intact
  return $url;
  ```
- **Expected Behavior**: Media URLs served to client browsers should never expose private API credentials or service tokens.
- **Actual Behavior**: If Telegram cloud storage is enabled in Admin settings, all uploaded property images, project photos, and stories URLs contain the raw Telegram Bot Token in their URL path, delivered verbatim to public browsers.
- **User or Business Impact**: Complete compromise of the Telegram Bot. Attackers can view channel history, delete uploaded media files, send unauthorized messages, and hijack the storage channel.
- **Recommended Minimal Fix**: Implement a backend proxy route (e.g. `GET /api/media-proxy?file_id=...`) or configure a Cloudflare Worker / CDN proxy that injects the Telegram Bot Token server-side.
- **Change Required**: **Backend only**.

---

### Finding INT-01: Missing Country Invalidation in Homepage React Query Caching
- **Severity**: **HIGH**
- **Affected File & Line**: `eBroker-Web/src/components/home/Home.jsx`, lines 204–216; `src/components/layout/Header.jsx`, line 448.
- **Supporting Evidence**:
  ```javascript
  // Home.jsx:204
  const propertySectionsQuery = useQuery({
      queryKey: ['homepagePropertySections', homepageLocationParams.latitude || "", homepageLocationParams.longitude || "", homepageLocationParams.radius || "", isUserLoggedIn, activeLanguage],
      staleTime: 10 * 60 * 1000,
  });
  ```
  The query key omits `activeCountry?.id`. In `Header.jsx:448`, switching countries dispatches `setActiveCountry` but does not invalidate TanStack Query cache keys.
- **Expected Behavior**: Switching countries in the header dropdown should immediately update homepage property and project sections to reflect the newly selected country.
- **Actual Behavior**: Homepage sections remain cached for up to 10 minutes with listings from the previous country.
- **User or Business Impact**: End users browsing multiple countries see inconsistent or stale listings until cache expiration or page reload.
- **Recommended Minimal Fix**: In `Header.jsx:448`, add query cache invalidation (`queryClient.invalidateQueries({ queryKey: ['homepagePropertySections'] })`, etc.) and append `activeCountryId` to the `queryKey` in `Home.jsx`.


---

### Finding INT-02: Listing Pages Lack Country Dependency in Fetch Effects
- **Severity**: **HIGH**
- **Affected File & Line**: `eBroker-Web/src/components/pagescomponents/PropertyList.jsx`, lines 297–305; `src/components/project-listing/ProjectListing.jsx`, lines 159–163.
- **Supporting Evidence**:
  ```javascript
  // PropertyList.jsx:297
  useEffect(() => {
    if (router?.isReady) {
      fetchData(false, true);
    }
  }, [filters, router?.isReady, sortBy]);
  ```
- **Expected Behavior**: Changing the active country dropdown while viewing the property catalog or project catalog should immediately trigger `fetchData` for the new country.
- **Actual Behavior**: Because `activeCountry` is not in the dependency array, changing the country dropdown does nothing until the user changes another filter, clicks load more, or navigates away.
- **User or Business Impact**: Confusion when changing the country dropdown on listing pages without visual update.
- **Recommended Minimal Fix**: Read `activeCountryId` from `useActiveCountryId()` and include it in the `useEffect` dependencies of `PropertyList.jsx` and `ProjectListing.jsx`.
- **Change Required**: **Frontend only**.

---

### Finding UX-01: Story Video Player Missing `onError` Failure Handling
- **Severity**: **MEDIUM**
- **Affected File & Line**: `eBroker-Web/src/components/stories/StoryViewer.jsx`, lines 624–633.
- **Supporting Evidence**:
  `<video>` element has `onLoadedMetadata={handleVideoMetadata}` but lacks `onError`. When video loading fails, the player displays a blank black box while the 5-second slide timer silently elapses.
- **Expected Behavior**: Broken or unreachable story videos should present a clear error indicator ("Video failed to load") with an immediate skip button.
- **Actual Behavior**: Player freezes on black background until timer finishes.
- **User or Business Impact**: Degraded story viewer user experience.
- **Recommended Minimal Fix**: Add `onError={() => setHasVideoError(true)}` to render an error state and skip button.
- **Change Required**: **Frontend only**.

---

### Finding PRIV-01: Agent Followers Table Discloses User Email Addresses
- **Severity**: **MEDIUM**
- **Affected File & Line**: `Ebroker-Admin/app/Http/Controllers/Api/AgentApiController.php`, lines 569–575; `eBroker-Web/src/components/agent/AgentFollowers.jsx`, lines 100–108.
- **Supporting Evidence**:
  `getAgentDashboardFollowersData` selects `email` from `Customer` and passes it to the agent portal. `AgentFollowers.jsx` renders `<Link href={"mailto:" + follower.email}>`.
- **Expected Behavior**: A user following an agent may expect their subscription to be social without automatically sharing their direct email address with the agent.
- **Actual Behavior**: Any user who clicks "Follow" on an agent has their email displayed in that agent's portal.
- **User or Business Impact**: Potential privacy or spam concern if users are unaware following an agent shares their email.
- **Recommended Minimal Fix**: Review platform privacy policy, or partially mask email (`j***@example.com`) unless the user explicitly books an appointment or initiates an inquiry.
- **Change Required**: **Backend and/or Frontend**.

---

### Finding PERF-01: Unoptimized `<img>` Element in AddStoryModal
- **Severity**: **LOW**
- **Affected File & Line**: `eBroker-Web/src/components/stories/AddStoryModal.jsx`, line 1705.
- **Supporting Evidence**: ESLint warning `@next/next/no-img-element`.
- **Expected Behavior**: Use Next.js `<Image />` for image optimization.
- **Actual Behavior**: Native `<img>` used for local thumbnail preview.
- **User or Business Impact**: Negligible (local blob preview URL).
- **Recommended Minimal Fix**: Add `// eslint-disable-next-line @next/next/no-img-element` or convert to Next.js `Image` with unoptimized prop.
- **Change Required**: **Frontend only**.

---

### Finding INFO-01: Automatic Deletion of `pages/sitemap.xml.js` in Static Mode
- **Severity**: **INFORMATIONAL**
- **Affected File**: `eBroker-Web/scripts/setup-sitemap.js`, line 256.
- **Description**: In static mode (`NEXT_PUBLIC_SEO=false`), the sitemap script intentionally deletes `pages/sitemap.xml.js` to avoid Next.js build collision with `public/sitemap.xml`. The file is restored automatically from an embedded template if `NEXT_PUBLIC_SEO=true`.

---

### Finding INFO-02: Payload `country_id` Precedence in `CountryContextMiddleware`
- **Severity**: **INFORMATIONAL**
- **Affected File**: `Ebroker-Admin/app/Http/Middleware/CountryContextMiddleware.php`, line 28.
- **Description**: Verified that `country_id` provided in the request body wins over `X-Country-Id`. This guarantees that creating or updating a listing in a specific country is never overridden by the user's active browsing header.

- **Change Required**: **Frontend only**.
