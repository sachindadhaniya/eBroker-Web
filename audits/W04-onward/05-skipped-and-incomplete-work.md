# SQUARE29 / EBROKER — SKIPPED AND INCOMPLETE WORK INVENTORY

**Auditor:** Senior Software Architect & Lead Full-Stack Code Auditor  
**Audit Target:** `D:\Project\real estate\code\mymodified`  
**Audit Date:** October 22, 2026  

---

## 1. Executive Summary

This inventory documents all tasks, features, and requirements from W04 onward that were:
1. **Skipped** during implementation despite being planned.
2. **Partially Completed** with incomplete functionality or broken contracts.
3. **Reported Complete but Disagreeing with Source Reality**.
4. **Subject to Scope Mutation or Omission** without documented tracking.

Understanding this incomplete backlog is essential before initiating any new feature development for the Square29 Indian marketplace.

---

## 2. Incomplete & Skipped Tasks Register

---

### ITEM 1: Task W07 — Bulk Import, Watermark & Become Builder Safe Integration
- **Original Plan Reference:** `D:\Project\real estate\code\audits\W00\W00-proposed-implementation-sequence.md` (lines 97–106).
- **Intended Scope:**
  1. Re-add bulk import API methods to `src/api/apiRoutes.js` and wire `UserImport.jsx`.
  2. Verify `AgentWatermarkSettings.jsx` API connections to backend.
  3. Update `BecomeBuilderForm.jsx` to gracefully query `get_user_verification_form` or provide fallback navigation to `/become-agent` to eliminate broken import errors.
- **Actual Historical Execution:**
  - **SKIPPED AS A DEDICATED MILESTONE**. No `audits/W07` folder or report was ever compiled.
- **Current Source Discrepancy & Broken Contract:**
  - Part 1 (Bulk Import): Completed in code (`UserImport.jsx` and `ImportApiController.php`).
  - Part 2 (Watermark Settings): Completed in code (`AgentWatermarkSettings.jsx` and `AgentApiController.php`).
  - **Part 3 (Become Builder): INCOMPLETE AND BROKEN.**
    - `BecomeBuilderForm.jsx` queries `apiEndpoints.GET_BUILDER_VERIFICATION_FORM` (`"get-builder-verification-form"`).
    - The Laravel backend route does **NOT** exist (`routes/api.php` only exposes `get_user_verification_form`).
    - Visiting `/become-builder-form` throws HTTP 404 from the backend, leaving the onboarding form broken.
- **Impact:** Builders cannot onboard through the automated verification form.
- **Status:** **`PARTIALLY_COMPLETE (ACTIVE DEFECT)`**.

---

### ITEM 2: Milestone W06 — Planned Scope Mutation vs. Actual Execution
- **Original Plan Reference:** `W00-proposed-implementation-sequence.md` (lines 82–95).
- **Intended Scope in W00:** *"Task W06: RERA & Government Certification Re-integration"*.
  - Plan was to port RERA fields into `PropertyDetailsTab.jsx`, `ProjectDetailsTab.jsx`, `PropertyInfoBanner.jsx`, and `ProjectInfoBanner.jsx`.
- **Actual Historical Execution:**
  - When engineers reached W06, they discovered RERA fields were already ported during Milestone W03 and preserved across W05A–W05D.
  - Instead of logging a formal change-of-scope note, W06 was repurposed into an **Integration Audit and Release-Readiness Milestone** (`W06A` through `W06F`).
- **Discrepancy / Documentation Gap:**
  - `W00-proposed-implementation-sequence.md` was never updated to reflect that W06 became the Cross-Feature Integration Audit. Any engineer reading W00 expects W06 to be RERA integration and W07 to be Bulk Import, whereas the codebase directory `eBroker-Web/audits/` contains W06A–W06F and no W07.
- **Status:** **`DOCUMENTATION_DISCREPANCY (RESOLVED VIA AUDIT)`**.

---

### ITEM 3: Trilingual Localization Scope (Gujarati, Hindi, English)
- **Marketplace Requirement:** Square29 requires native support for English, Hindi, and Gujarati to serve Western India (Gujarat, Mumbai, Pune, NCR).
- **Planned vs Actual State:**
  - `Ebroker-Admin/resources/lang`: Contains `en.json`, `hi.json`, `fr.json`, `ru.json`. Gujarati (`gu.json`) is **completely missing**.
  - `eBroker-Web/src/utils/translation.js`: Hardcodes a switch statement returning only `en.json`. Hindi (`hi.json`) is not bundled into the web client.
- **Impact:**
  - The marketplace is currently English-only on the web frontend. Regional language users cannot read property listings, agreements, or builder project details in Gujarati or Hindi.
- **Status:** **`PARTIALLY_COMPLETE (MISSING GUJARATI / UNBUNDLED HINDI)`**.

---

### ITEM 4: Builder Platform Multi-Tower & Unit Availability Hierarchy
- **Marketplace Requirement (99acres / Magicbricks Parity):**
  - Major Indian builder projects feature multiple towers (e.g., Tower A, B, C, D) with distinct floor plates, unit layouts (2BHK, 3BHK, 4BHK), and real-time inventory matrices (Sold, Available, Under Offer).
- **Current Codebase State:**
  - In `Ebroker-Admin` and `eBroker-Web`, a project has flat child properties linked via `project_id`.
  - There is no relational model for `Tower`, `Floor`, or `UnitMatrix`.
  - Pricing is flat per project rather than per tower/floor band.
- **Status:** **`MISSING_GAP`**.

---

### ITEM 5: Saved Search Alerts & Automated Match Notifications
- **Marketplace Requirement (99acres / Magicbricks Parity):**
  - Users searching for "3 BHK in Satellite, Ahmedabad under 1.5 Cr" expect an option to "Save Search" and receive daily or instant WhatsApp/Email alerts when a matching new listing or scraped listing is published.
- **Current Codebase State:**
  - Users can save favorites (`add_favourite`).
  - While `WhatsAppService.php` has marketing broadcast capabilities, there is no automated event trigger connecting new property publication to user saved search filter criteria.
- **Status:** **`MISSING_GAP`**.

---

### ITEM 6: Automated Lead Round-Robin Distribution for Agencies & Builders
- **Marketplace Requirement:**
  - When an enquiry is received for an agency or builder listing, it should automatically be routed to an active sales executive within the assigned branch or team using round-robin logic, with follow-up SLA reminders.
- **Current Codebase State:**
  - Backend has `Team` and `Branch` models, and enquiries are logged in `propertys_inquiries`.
  - However, enquiry assignment is purely static (`propertys_inquiry` belongs to property owner). Automated round-robin rotation among team members does not exist.
- **Status:** **`BASIC_IMPLEMENTED (MANUAL ASSIGNMENT ONLY)`**.

---

### ITEM 7: Indian GST Compliant Tax Invoicing
- **Marketplace Requirement:**
  - Real estate listing portals in India charging agents or builders for packages must generate sequential GST tax invoices with 18% GST (CGST/SGST/IGST breakdown) and record platform and buyer GSTIN numbers.
- **Current Codebase State:**
  - Receipts are generated via `getPaymentReceipt`, but lack GST calculation, GSTIN fields, and formal tax invoice numbering.
- **Status:** **`BASIC_IMPLEMENTED (NON-COMPLIANT FOR INDIAN TAX)`**.

---

## 3. Discrepancy Matrix: Historical Reports vs. Current Source

| Artifact / Claim | Documented Claim | Current Source Reality | Discrepancy Severity |
|---|---|---|---|
| `W06F-release-readiness-audit.md` | *"APPROVED FOR PRODUCTION RELEASE"* | Approved **only for official 1.8.0 vendor core features**. Builder verification form (`/become-builder-form`) throws HTTP 404. | **HIGH** |
| `W00-proposed-implementation-sequence.md` | Task W06 = "RERA Re-integration" | RERA was completed in W03. W06 became "Cross-Feature Integration Audit". | **LOW (Doc only)** |
| `W00-proposed-implementation-sequence.md` | Task W07 = "Bulk Import, Watermark & Become Builder" | W07 was never compiled as a milestone; BecomeBuilder form left broken. | **HIGH** |
| `routes/api.php:150-164` | Clean API route definitions | 6-line Story route block duplicated verbatim back-to-back. | **LOW** |
| `translation.js` | Multilingual support | Switch statement hardcodes fallback to `enTranslation`; Hindi & Gujarati missing. | **MEDIUM** |
