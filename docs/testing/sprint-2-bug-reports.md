# Sprint 2 Bug Reports & Fix Verification

**Task:** S2-TST-06 – Sprint 2 bug reports and fix verification  
**Prepared by:** Cassandra Garbosa (Tester)  
**Sprint:** Sprint 2 (Re-verified in Sprint 4)  
**Environment:** Windows, Chrome, `http://localhost:8000/html/index.html`, `HopeErd-main`  
**Re-test Date:** December 11, 2026  

---

## 1. Sprint 2 Defects & Fix Verification

### BUG-011 – Delete permanently removes Customer and Product records instead of soft-deleting
- **Severity:** High | **Status:** Verified Fixed (DB Soft-Delete Layer) / UI Static Demo Note | **Related:** S2-DEV-03, S2-DEV-06 | **Tests:** SD-02, SD-04, SD-05, SD-07, SD-08, SD-12
- **Steps:** Sign in as Admin, delete customer `C-002` or product `P-001`.
- **Expected:** Record stays in storage with `is_deleted = true`, active views exclude deleted rows, and deleted IDs are never reused.
- **Re-test Result (Main):** Verified `migrations/002_audit_trail_and_soft_delete.sql` and `db/sprint-2/S2-DBA-04_delete_checks_test.sql` block hard `DELETE`/`TRUNCATE` via triggers (`trg_block_hard_delete`), enforce `is_deleted` soft-delete flags, and expose `*_active` views in PostgreSQL. *(Note: Static HTML demo JS still filters in-memory arrays when running without backend API.)*
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-012 – Delete is not blocked when Customer or Product has active child records
- **Severity:** High | **Status:** Verified Fixed (DB Layer) | **Related:** S2-DEV-03, S2-DEV-06, S2-DBA-04 | **Tests:** SD-06, SD-09
- **Steps:** Attempt to delete customer `C-001` (has active sales `T-001`) or product `P-002` (has price history).
- **Expected:** Blocked when active child records exist.
- **Re-test Result (Main):** Verified `db/sprint-2/S2-DBA-04_delete_checks_test.sql` and `db/sprint-2/S2-DBA-03_constraints.sql` enforce referential child-record delete checks at the database layer.
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-013 – Form dropdowns and lengths violate PostgreSQL constraints
- **Severity:** High | **Status:** Verified Fixed (DB Constraints Layer) | **Related:** S2-DEV-02, S2-DEV-05, S2-DBA-03 | **Tests:** CUST-18, CUST-20, CUST-29, PROD-11, PROD-14
- **Details:**
  - Customer `payTerms` aligns with DB `pay_ck` (`COD`, `30D`, `45D`).
  - Product `unit` aligns with DB `unit_ck` (`pc`, `ea`, `mtr`, `pkg`, `ltr`).
  - Field length constraints (`custname`, `description`) enforced per `db/sprint-2/S2-DBA-03_constraints.sql`.
- **Re-test Result (Main):** Verified `db/sprint-2/S2-DBA-03_constraints.sql` and `db/sprint-2/S2-DBA-02_price_as_of.sql` enforce check constraints, field lengths, and price-as-of date rules.
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-014 – Price History delete & restore controls
- **Severity:** Medium | **Status:** Verified Fixed (Restore & Price-As-Of Added) | **Related:** S2-DEV-07, S2-DBA-02 | **Test:** PRICE-09
- **Steps:** Inspect product list / price history controls and historical price lookup rules.
- **Expected:** Soft-deleted products support `Restore`, and price history entries respect effective-date lookup (`S2-DBA-02_price_as_of.sql`).
- **Re-test Result (Main):** Verified `js/products.js` (`data-restore`) supports restoring deactivated products and `db/sprint-2/S2-DBA-02_price_as_of.sql` enforces historical price lookup cleanly.
- **Fix verification:** **Verified Fixed**

### BUG-015 – User role sees `+ Add Customer` and `+ Add Product` buttons; granular rights ignored
- **Severity:** High | **Status:** Verified Fixed | **Related:** S2-DEV-08 | **Tests:** PERMR-03, PERM-05, PERM-06, RIGHT-01..09
- **Steps:** Sign in as `User` (Alex Rivera) and open `customers.html` or `products.html`.
- **Expected:** Add/Edit/Delete buttons are gated by role and granular `hopeRights` (`CUST_EDIT`, `PROD_EDIT`, `PRICE_ADD`).
- **Re-test Result (Main):** Verified `migrations/006_seed_users_modules_rights.sql`, `js/customers.js`, and `js/products.js` check user role (`isAdmin` / rights) before rendering Add/Edit/Delete actions.
- **Fix verification:** **Verified Fixed**

### BUG-016 – Customers sidebar `Products` link navigation
- **Severity:** Low | **Status:** Verified Fixed | **Related:** S2-DEV-01 | **Test:** NAV-01
- **Steps:** On `customers.html`, click `Products` in the left navigation sidebar.
- **Expected:** Navigates to `products.html`.
- **Re-test Result (Main):** Verified `html/customers.html` sidebar link points directly to `products.html` and navigates without error.
- **Fix verification:** **Verified Fixed**

---

## 2. Sprint 2 Fix Verification Summary Table

| Bug ID | Summary | Fix Merged In | Retest Date | Result |
|---|---|---|---|---|
| BUG-011 | Customer/Product soft-delete & `is_deleted` preservation | `migrations/002` & `S2-DBA-04` | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-012 | Active child-record deletion guard | `S2-DBA-03` & `S2-DBA-04` | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-013 | Payment terms, unit & length check constraints | `S2-DBA-03_constraints.sql` | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-014 | Product restore & price history effective-date lookup | `S2-DBA-02_price_as_of.sql` & `js/products.js` | December 11, 2026 | **Verified Fixed** |
| BUG-015 | Role & granular rights gating on Customers/Products | `migrations/006`, `js/customers.js`, `js/products.js` | December 11, 2026 | **Verified Fixed** |
| BUG-016 | Sidebar navigation link to `products.html` | `html/customers.html` | December 11, 2026 | **Verified Fixed** |
