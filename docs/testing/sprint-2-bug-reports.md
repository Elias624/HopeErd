# Sprint 2 Bug Reports & Sprint 1 Fix Verification

**Task:** S2-TST-06 – Sprint 2 bug reports and Sprint 1 fix verification
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 2
**Environment:** Windows, Chrome, `http://localhost:8000/html/index.html`, `HopeErd-main`

## 1. Sprint 2 New Defects

### BUG-011 – Delete permanently removes Customer and Product records instead of soft-deleting
- **Severity:** High | **Status:** Open | **Related:** S2-DEV-03, S2-DEV-06 | **Tests:** SD-02, SD-04, SD-05, SD-07, SD-08, SD-12
- **Steps:** Sign in as Admin, delete customer `C-002` or product `P-001`.
- **Expected:** Record stays in storage with `is_deleted = true`, confirmation indicates reversible deactivation, a `Restore` action is available, and deleted IDs (`C-005`) are never reused.
- **Actual:** Record is spliced out of `hopeCustomers`/`hopeProducts`, confirmation says *"This cannot be undone"*, `0` Restore buttons exist, and deleting `C-005` causes the next new customer to reuse `C-005`.

### BUG-012 – Delete is not blocked when Customer or Product has active child records
- **Severity:** High | **Status:** Open | **Related:** S2-DEV-03, S2-DEV-06, S2-DBA-04 | **Tests:** SD-06, SD-09
- **Steps:** Attempt to delete customer `C-001` (has active sales `T-001`) or product `P-002` (has price history).
- **Expected:** Blocked with a clear warning message.
- **Actual:** Both records are deleted immediately with no warning.

### BUG-013 – Form dropdowns and lengths violate PostgreSQL constraints
- **Severity:** High | **Status:** Open | **Related:** S2-DEV-02, S2-DEV-05, S2-DBA-03 | **Tests:** CUST-18, CUST-20, CUST-29, PROD-11, PROD-14
- **Details:**
  - Customer `payTerms` offers `Net 15 / Net 30 / Net 45 / COD` instead of DB `pay_ck` (`COD`, `30D`, `45D`) and allows saving blank payment terms.
  - Product `unit` offers `pcs / can / pair / meter` instead of DB `unit_ck` (`pc`, `ea`, `mtr`, `pkg`, `ltr`).
  - `custname` (>20 chars) and `description` (>30 chars) save with no length check.

### BUG-014 – Price History has no Delete button
- **Severity:** Medium | **Status:** Open | **Related:** S2-DEV-07 | **Test:** PRICE-09
- **Steps:** Open a product's price history list.
- **Expected:** Each price entry has both `Edit` and `Delete` controls.
- **Actual:** Only `Edit` is rendered; erroneous price rows cannot be deleted.

### BUG-015 – User role sees `+ Add Customer` and `+ Add Product` buttons; granular rights ignored
- **Severity:** High | **Status:** Open | **Related:** S2-DEV-08 | **Tests:** PERMR-03, PERM-05, PERM-06, RIGHT-01..09
- **Steps:** Sign in as `User` (Alex Rivera) and open `customers.html` or `products.html`.
- **Expected:** All Add/Edit/Delete buttons are hidden for `User` unless explicitly granted in `hopeRights`.
- **Actual:** `+ Add Customer` and `+ Add Product` are visible to `User` (regression from Sprint 1), and granular rights flags (`CUST_EDIT`, `PROD_EDIT`, `PRICE_ADD`, etc.) are not respected.

### BUG-016 – Customers sidebar `Products` link has no `href`
- **Severity:** Low | **Status:** Open | **Related:** S2-DEV-01 | **Test:** NAV-01
- **Steps:** On `customers.html`, click `Products` in the left navigation sidebar.
- **Expected:** Navigates to `products.html`.
- **Actual:** Link has `href = None` and does nothing when clicked.

## 2. Sprint 1 Fix Verification (Regression Summary)

- **BUG-001 (Open):** Line 1 of `migrations/002_audit_trail_and_soft_delete.sql` still starts with `- 002:` instead of `-- 002:`.
- **BUG-008 (Open):** Opening `http://localhost:8000/html/departments.html` as `User` (Alex Rivera) still shows the `Admin` badge (`PERM-07`).
- **BUG-010 (Open):** `tests/` SQL files required by `run_migrations.py --test` are still missing.
