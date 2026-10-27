# TASK W05B — Backend API Contract Review

**Audit Date:** 2026-10-22  
**Task:** W05B — Official eBroker 1.8.0 Country & Currency Integration  
**Backend Reference:** `D:\Project\real estate\code\mymodified\Ebroker-Admin`  

---

## 1. Verified Country & Currency Endpoints

### 1. Endpoint: `GET /api/get-countries`

- **Route Definition:** `routes/api.php:370`
  ```php
  Route::get('get-countries', [SettingsApiController::class, 'getCountries'])->name('get-countries');
  ```
- **Controller Method:** `App\Http\Controllers\API\SettingsApiController@getCountries` (`SettingsApiController.php:660-697`)
- **HTTP Method:** `GET`
- **Middleware:** `throttle:api`, `SubstituteBindings`, `ApiLocalizationMiddleware`, `DemoMiddleware`, `CheckLoginApi`, `ActiveRoleMiddleware` (Public endpoint, no auth required).
- **Parameters:**
  - `id`: Optional, integer. Validated as `nullable|exists:countries,id`.
- **Query & Transformation:**
  - Queries `Country::where('status', 1)`
  - Optional `when($request->id, ...)`
  - Selects `id`, `name`, `code`, `default_language_id`, `currency_id`, `latitude`, `longitude`
  - Maps through `formatCountryData($country)`:
    ```php
    [
        'id' => $country->id,
        'name' => $country->name,
        'code' => $country->code,
        'latitude' => $country->latitude,
        'longitude' => $country->longitude,
        'language_id' => $language->id ?? null,
        'language_code' => $language->code ?? null,
        'language_name' => $language->name ?? null,
        'currency_id' => $currency->id ?? null,
        'currency_code' => $currency->code ?? null,
        'currency_symbol' => $currency->symbol ?? null,
    ]
    ```
- **Response Envelopes:**
  - Success with data:
    ```json
    {
      "error": false,
      "message": "Data Fetched Successfully",
      "data": [
        {
          "id": 1,
          "name": "India",
          "code": "IN",
          "latitude": "20.5937",
          "longitude": "78.9629",
          "language_id": 1,
          "language_code": "en",
          "language_name": "English",
          "currency_id": 1,
          "currency_code": "INR",
          "currency_symbol": "₹"
        }
      ]
    }
    ```
  - Empty:
    ```json
    {
      "error": false,
      "message": "No Data Found",
      "data": []
    }
    ```
  - Validation error:
    ```json
    {
      "error": true,
      "message": "The selected id is invalid."
    }
    ```
- **Frontend Caller:** `api.getCountries({ id })` in `src/api/apiRoutes.js`, consumed by `Layout.jsx` and `siteQueries.js`.

---

### 2. Endpoint: `GET /api/get-currencies`

- **Route Definition:** `routes/api.php:371`
  ```php
  Route::get('get-currencies', [SettingsApiController::class, 'getCurrencies'])->name('get-currencies');
  ```
- **Controller Method:** `App\Http\Controllers\API\SettingsApiController@getCurrencies` (`SettingsApiController.php:719-743`)
- **HTTP Method:** `GET`
- **Middleware:** `throttle:api`, `SubstituteBindings`, `ApiLocalizationMiddleware`, `DemoMiddleware`, `CheckLoginApi`, `ActiveRoleMiddleware` (Public endpoint, no auth required).
- **Parameters:** None.
- **Query & Fields:**
  - Queries `Currency::where('status', 1)->select('id', 'name', 'code', 'symbol')->get()`
- **Response Envelopes:**
  - Success with data:
    ```json
    {
      "error": false,
      "message": "Data Fetched Successfully",
      "data": [
        {
          "id": 1,
          "name": "Indian Rupee",
          "code": "INR",
          "symbol": "₹"
        }
      ]
    }
    ```
  - Empty:
    ```json
    {
      "error": false,
      "message": "No Data Found",
      "data": []
    }
    ```
- **Frontend Caller:** `api.getCurrencies()` in `src/api/apiRoutes.js`, consumed by `PropertyDetailsTab.jsx`.

---

## 2. Country Context & Header Handling

### 2.1 Backend Middleware: `CountryContextMiddleware`
- Location: `app/Http/Middleware/CountryContextMiddleware.php`
- Logic:
  ```php
  public function handle(Request $request, Closure $next)
  {
      if ($request->filled('country_id')) {
          return $next($request);
      }

      $headerCountryId = $request->header('X-Country-Id');

      if ($headerCountryId !== null && trim($headerCountryId) !== '' && ctype_digit(trim($headerCountryId))) {
          $request->merge(['country_id' => (int) trim($headerCountryId)]);
      }

      return $next($request);
  }
  ```
- Purpose: Bridges the frontend's `X-Country-Id` HTTP header into `$request->country_id` across backend endpoints without modifying route queries.

### 2.2 Controller Filtering Support
The backend controllers natively query `country_id`:
- `PropertyApiController.php:187`: `$property = $property->where('country_id', $request->country_id);`
- `ProjectApiController.php:569`: `$query->where('country_id', $request->country_id);`
- `StoryApiController.php:98-99`: Filters stories by property/project `country_id`.
- `HomepageApiController.php:117, 315, 378, 488`: Sections scoped by `country_id`.
- `PersonalisationApiController.php:90`: User personalized feed supports comma-separated `country_ids`.

---

## 3. Currency Model & Conversion Facts

1. **No Exchange Rate Conversion**:
   - The backend database schema contains no table or columns for exchange rates (`conversion_rate`, `exchange_rate`).
   - Neither Laravel controllers nor official frontend models attempt numeric currency conversion.
2. **Per-Listing Stored Currency**:
   - The `propertys` table contains a dedicated column: `currency_id` (foreign key to `currencies.id`, nullable).
   - In `App\Models\Property`:
     ```php
     public function propertyCurrency()
     {
         return $this->belongsTo(Currency::class, 'currency_id');
     }

     public function getCurrencySymbolAttribute(): ?string
     {
         return optional($this->propertyCurrency)->symbol
             ?? optional((new CachingService)->getDefaultCurrency())->symbol;
     }
     ```
   - Projects do not store individual currency (unit prices are stored on property child units).
3. **Safety Guarantee**:
   - A property listed in INR will always be returned and rendered with its listing currency (INR / ₹).
   - User country selection in the header never relabels or converts listing currency amounts.
