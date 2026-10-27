# W05D — Backend API Contract Verification

## 1. Verified Backend Endpoints (`mymodified/Ebroker-Admin`)

### A. Property Draft Operations

#### 1. Create Property Draft
- **Route**: `POST /api/post-property`
- **Controller**: `App\Http\Controllers\Api\PropertyApiController@post_property`
- **Middleware**: `auth:sanctum`
- **Draft Payload**:
  - `is_draft`: `true` (accepted as string `"true"` or boolean)
  - All standard property fields (title, price, category_id, property_type, etc.)
  - `currency_id` & `country_id` (W05B)
  - `certification_number`, `certification_status`, `certification_url` (W03 RERA)
- **Validation Behavior**:
  - When `is_draft` is `true`, validation constraints are relaxed:
    - `latitude`: `nullable` (normally required)
    - `longitude`: `nullable` (normally required)
    - `rentduration`: `nullable` (normally required for rent listings)
    - `price`: `['nullable', 'numeric', 'max:...']` (normally required, min:1)
    - `video_link`: `nullable`
- **Database Outcome**:
  - Property is created with `request_status = 'draft'` and `status = 0`.
  - Quota is not consumed.

#### 2. Update Property Draft
- **Route**: `POST /api/update-post-property`
- **Controller**: `App\Http\Controllers\Api\PropertyApiController@update_post_property`
- **Middleware**: `auth:sanctum`
- **Payload**:
  - `id`: Property ID (required, must belong to authenticated user)
  - `action_type`: `"0"`
  - `is_draft`: `true` to keep as draft; `false` to graduate
  - Property details, media IDs to remove, country/currency, RERA fields
- **Draft Update Outcome (`is_draft: true`)**:
  - Updates saved fields, maintains `request_status = 'draft'` and `status = 0`.

#### 3. Graduate / Publish Property Draft
- **Route**: `POST /api/update-post-property`
- **Controller**: `App\Http\Controllers\Api\PropertyApiController@update_post_property`
- **Payload**: `id`, complete property form data, `is_draft: false` (or omitted)
- **Graduation Logic**:
  - Detects `$wasDraft = ($property->getRawOriginal('request_status') === 'draft')`.
  - Validates full required listing fields.
  - Checks package listing quota: `HelperService::checkPackageLimit(PROPERTY_LIST)`.
  - If quota available: updates package limit, assigns `request_status = 'approved'` (if auto-approve enabled) or `'pending'`, and sets `status = 1`.
  - If quota exhausted: returns error: *"Your package limit is exceeded. Please upgrade your package to activate this listing."*
- **Alternative Graduation Route**:
  - `POST /api/update-property-status` with `{ property_id: id }` also triggers `$this->graduateDraft($property)` if the property has `request_status === 'draft'`.
- **Note on Activate Listing Route**:
  - `POST /api/activate-listing` is reserved for expired listings. If called with a draft, it explicitly throws:
    *`"Drafted listings cannot be activated here — save the listing with complete details instead."`*

#### 4. Retrieve Property Drafts
- **Route**: `GET /api/get-added-properties`
- **Controller**: `App\Http\Controllers\Api\PropertyApiController@getAddedProperties`
- **Middleware**: `auth:sanctum`
- **Query Params**:
  - `request_status`: `'draft'` (or omitted to return all user listings)
  - `offset`, `limit`
- **Outcome**: Returns paginated list of authenticated user's drafted properties.

#### 5. Delete Property Draft
- **Route**: `POST /api/delete_property`
- **Controller**: `App\Http\Controllers\Api\PropertyApiController@delete_property`
- **Payload**: `{ id: property_id }`
- **Outcome**: Soft-deletes or removes property owned by `Auth::user()->id`.

---

### B. Project Draft Operations

#### 1. Create Project Draft
- **Route**: `POST /api/post-project`
- **Controller**: `App\Http\Controllers\Api\ProjectApiController@post_project`
- **Middleware**: `auth:sanctum`
- **Draft Payload**:
  - `is_draft`: `true`
  - `category_id`, `city`, `state`, `country`, `country_id`, `image`, plans, documents, translations
  - `certification_number`, `certification_status`, `certification_url` (RERA)
- **Outcome**:
  - Creates project with `status = 0` and `request_status = 'draft'`.
  - Package quota is not deducted. If package limit is unavailable on submit without draft flag, backend automatically saves as draft.

#### 2. Update / Graduate Project Draft
- **Route**: `POST /api/post-project`
- **Controller**: `App\Http\Controllers\Api\ProjectApiController@post_project`
- **Payload**: `id: project_id`, project form data, `is_draft: true` (to update draft) or `is_draft: false` (to graduate)
- **Graduation Logic**:
  - Detects `$wasDraft = ($project->getRawOriginal('request_status') === 'draft')`.
  - When `is_draft` is false: checks package limit, updates status to `approved` / `pending`, sets `status = 1`.
- **Alternative Graduation Route**:
  - `POST /api/update-project-status` with `{ project_id: id }` triggers `$this->graduateDraft($project)`.

#### 3. Retrieve Project Drafts
- **Route**: `GET /api/get-added-projects`
- **Controller**: `App\Http\Controllers\Api\ProjectApiController@getAddedProjects`
- **Query Params**: `request_status: 'draft'`, `offset`, `limit`
- **Outcome**: Returns authenticated user's drafted projects.

#### 4. Delete Project Draft
- **Route**: `POST /api/delete_project`
- **Payload**: `{ id: project_id }`
- **Outcome**: Removes project and associated media owned by `Auth::user()->id`.

---

### C. Quarantined Public Catalog
The following public endpoints strictly filter by active, approved status:
- `GET /api/get-property-list`: `Property::where(['status' => 1, 'request_status' => 'approved'])`
- `GET /api/get-projects`: `Projects::where(['request_status' => 'approved', 'status' => 1])`
Draft records are never indexed by search engines, exposed in sitemaps, or visible to unauthenticated users.
