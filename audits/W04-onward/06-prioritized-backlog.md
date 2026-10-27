# SQUARE29 / EBROKER — PRIORITIZED PRODUCT BACKLOG

**Auditor:** Senior Software Architect & Lead Full-Stack Code Auditor  
**Audit Target:** Square29 Real Estate Marketplace Platform  
**Purpose:** Planning Documentation Only (Do Not Execute During Audit Phase)  
**Audit Date:** October 22, 2026  

---

## 1. Backlog Phasing Strategy

To systematically bridge the gap between the audited eBroker 1.8.0 core and a full-featured Indian marketplace (99acres / Magicbricks caliber), the backlog is structured into three progressive phases:

1. **Phase 1: Remediation & Baseline Integrity (Sprint 7)**  
   Resolve open runtime defects, route mismatches, and code hygiene anomalies discovered during the audit.
2. **Phase 2: Indian Market Compliance & Regional Reach (Sprint 8)**  
   Implement trilingual localization (Gujarati, Hindi, English), GST tax invoicing, and city/locality SEO expansions.
3. **Phase 3: Core Marketplace Parity & Builder Platform (Sprints 9–10)**  
   Implement Builder Multi-Tower inventory matrices, Saved Search instant WhatsApp alerts, duplicate listing detection, and agency lead distribution.

---

## 2. Granular Prioritized Backlog Items

---

### Task MB-01: Become Builder Endpoint Remediation (Task W07-R)
- **Priority:** **P0 (BLOCKER / IMMEDIATE)**
- **Objective:** Fix the broken API route contract in `BecomeBuilderForm.jsx` that causes HTTP 404 on `/become-builder-form`.
- **Target Files:**
  - `eBroker-Web/src/api/apiEndpoints.js`
  - `eBroker-Web/src/api/apiRoutes.js`
  - `eBroker-Web/src/components/become-builder/BecomeBuilderForm.jsx`
  - `Ebroker-Admin/routes/api.php`
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. `getBuilderVerificationFormApi` queries the active Laravel endpoint `get_user_verification_form?form_type=become_builder`.
  2. `applyBuilderVerificationApi` posts to `apply_user_verification` with `form_type: 'become_builder'`.
  3. `/become-builder-form` renders dynamic step fields without throwing 404 or remaining on an infinite skeleton loader.
  4. Form submission creates a pending verification record in `verify_customer_forms` with `status = 'pending'`.
- **Test Requirements:**
  - Create automated integration test `test_become_builder_contract.js` asserting endpoint constants and form loading response.
  - Run `php artisan test --filter=VerificationApiControllerTest`.

---

### Task MB-02: Backend API Route Hygiene & Redundancy Cleanup
- **Priority:** **P1 (HIGH)**
- **Objective:** Remove the duplicate Story agent route definition in `Ebroker-Admin/routes/api.php`.
- **Target Files:**
  - `Ebroker-Admin/routes/api.php` (Lines 158–164)
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. Remove duplicate lines 158–164.
  2. Verify `php artisan route:list --name=upload-story` returns exactly 1 registered route.
  3. Re-run `test_w05a_stories_validation.js` to confirm zero regression.
- **Test Requirements:**
  - `php artisan route:list` inspection script.

---

### Task MB-03: Trilingual Localization (Gujarati, Hindi & English)
- **Priority:** **P1 (HIGH)**
- **Objective:** Enable full trilingual localization across web and admin portals to serve Western Indian buyers, sellers, and builders.
- **Target Files:**
  - `Ebroker-Admin/resources/lang/gu.json` (New)
  - `eBroker-Web/src/utils/gu.json` (New)
  - `eBroker-Web/src/utils/hi.json` (Ported from Admin)
  - `eBroker-Web/src/utils/translation.js`
  - `eBroker-Web/src/components/layout/Header.jsx` & `MobileMenu.jsx` (Language switcher)
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. Comprehensive Gujarati dictionary `gu.json` created covering all 1,200+ keys.
  2. `translation.js` dynamic loader supports `en`, `hi`, and `gu`.
  3. Language selector in Header allows switching between English (English), Hindi (हिन्दी), and Gujarati (ગુજરાતી).
  4. Active language persists in cookies (`language_code`) and updates API query headers.
- **Test Requirements:**
  - Automated JSON syntax and key parity test verifying identical keys across `en.json`, `hi.json`, and `gu.json`.

---

### Task MB-04: Indian GST Compliant Tax Invoicing
- **Priority:** **P2 (MEDIUM-HIGH)**
- **Objective:** Generate legal Indian GST tax invoices for subscription packages and featured listing purchases.
- **Target Files:**
  - `Ebroker-Admin/app/Services/PaymentService.php`
  - `Ebroker-Admin/app/Http/Controllers/Api/PaymentApiController.php`
  - `Ebroker-Admin/resources/views/invoices/gst-tax-invoice.blade.php`
  - `eBroker-Web/src/components/user/UserPackages.jsx`
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. Admin settings table stores Platform GSTIN, Legal Name, and State Code.
  2. Customer checkout collects Optional GSTIN and Trade Name for B2B billing.
  3. Tax calculation: Automatically calculates 18% GST (Intra-state: 9% CGST + 9% SGST; Inter-state: 18% IGST).
  4. Generates PDF invoice with SAC Code 997221, unique financial-year sequential invoice number (e.g. `SQ29/26-27/0001`), and downloadable receipt link.
- **Test Requirements:**
  - PHPUnit test verifying CGST/SGST vs IGST calculation logic and invoice numbering sequence.

---

### Task MB-05: Saved Search Alerts via Instant WhatsApp & Email
- **Priority:** **P2 (MEDIUM)**
- **Objective:** Allow users to save search filters and receive instant WhatsApp notifications via `WhatsAppService.php` when matching properties are posted.
- **Target Files:**
  - `Ebroker-Admin/app/Models/SavedSearch.php` (New)
  - `Ebroker-Admin/app/Listeners/NotifySavedSearchSubscribers.php` (New)
  - `eBroker-Web/src/components/pagescomponents/PropertyList.jsx` ("Save Search" Button)
- **Dependencies:** Task MB-03.
- **Acceptance Criteria:**
  1. Users on search/listing page can click "Save This Search" (saving category, city, budget range, BHK).
  2. When an approved property is created or imported, an asynchronous background job evaluates matching saved searches.
  3. Dispatches interactive WhatsApp card with property image, price, and direct link via `WhatsAppService::sendPropertyAlert()`.
  4. Users can manage or unsubscribe from saved searches in their user dashboard.
- **Test Requirements:**
  - Feature test simulating property creation and asserting queued WhatsApp notification payload.

---

### Task MB-06: Builder Platform — Multi-Tower & Visual Unit Inventory Matrix
- **Priority:** **P2 (MEDIUM-HIGH)**
- **Objective:** Transform flat project listings into comprehensive builder developments supporting Towers, Floor Plates, and real-time Unit Matrices.
- **Target Files:**
  - `Ebroker-Admin/app/Models/ProjectTower.php`, `ProjectFloor.php`, `ProjectUnit.php`
  - Database migrations for project hierarchy
  - `eBroker-Web/src/components/project-details/TowerUnitMatrix.jsx` (New)
- **Dependencies:** Task MB-01.
- **Acceptance Criteria:**
  1. Builders can configure multiple towers per project with distinct completion dates and RERA numbers.
  2. Supports visual unit matrix table showing unit number, configuration (2BHK/3BHK), carpet area in sq ft, facing, and status (Available, Blocked, Sold).
  3. Prospective buyers on project detail page can filter by tower and view unit floor plans directly.
- **Test Requirements:**
  - Model relationship unit tests and Next.js component rendering tests.

---

### Task MB-07: Automated Duplicate Listing Detection Engine
- **Priority:** **P3 (MEDIUM)**
- **Objective:** Implement automated duplicate detection to prevent broker spam across identical apartment units.
- **Target Files:**
  - `Ebroker-Admin/app/Services/ListingDeduplicationService.php` (New)
  - `Ebroker-Admin/app/Http/Controllers/PropertController.php`
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. Computes similarity score based on: Geo-proximity (< 30m), Building Name, Unit Number, and Price proximity (< 5% variance).
  2. Flags listings exceeding 85% match confidence for administrative review before public indexing.
  3. Allows admin to merge duplicate broker listings into a single canonical property card displaying "Available through 3 Agents".
- **Test Requirements:**
  - Unit tests evaluating deduplication scoring algorithms with various test listing pairs.

---

## 3. Recommended Backlog Execution Schedule

```
+-----------------------------------------------------------------------------------+
| SPRINT 7 (Remediation & Hygiene)                                                  |
| - MB-01: Become Builder Endpoint Remediation (P0)                                 |
| - MB-02: Backend API Route Hygiene & Duplicate Story Cleanup (P1)                 |
+-----------------------------------------------------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| SPRINT 8 (Indian Localization & Compliance)                                       |
| - MB-03: Trilingual Localization: Gujarati, Hindi, English (P1)                   |
| - MB-04: Indian GST Compliant Invoicing & B2B Tax Receipts (P2)                   |
+-----------------------------------------------------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| SPRINT 9 & 10 (Marketplace Growth & Builder Platform)                             |
| - MB-05: Saved Search WhatsApp Alerts (P2)                                        |
| - MB-06: Builder Platform Multi-Tower & Unit Matrix (P2)                          |
| - MB-07: Automated Duplicate Listing Detection Engine (P3)                        |
+-----------------------------------------------------------------------------------+
```
