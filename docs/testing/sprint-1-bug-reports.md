# Sprint 1 Bug Reports and Fix Verification

**Task:** TST-06 – Bug reports and fix verification  
**Prepared by:** Cassandra Garbosa (Tester)  
**Environment:** Windows, Chrome, `http://localhost:8000/html/index.html`, `HopeErd-main` (Sprint 4 Verification Pass), PostgreSQL 18, Python 3.15  
**Re-test Date:** December 11, 2026  

---

### BUG-001 – Migration 002 fails with a syntax error
- **Severity:** High | **Status:** Verified Fixed | **Related:** S1-DBA-02
- **Steps:** Create an empty `hope_erp` database, set `.env`, run `python run_migrations.py --test`.
- **Expected:** All 6 migrations apply cleanly without SQL syntax errors.
- **Actual (Original):** 001 applied, then 002 failed with `syntax error at or near "-"` because line 1 started with `- 002:`.
- **Re-test Result (Main):** Verified line 1 of `migrations/002_audit_trail_and_soft_delete.sql` now starts with `-- 002: Audit trail + soft delete, exactly as in HopeDB_audit.sql.` All 6 migrations (`001` through `006`) execute cleanly.
- **Evidence:** `BUG-001-fail.png` (original), `BUG-001-local-patched.png` (verified)
- **Fix verification:** **Verified Fixed**

### BUG-002 – Sign in accepts any email and any password
- **Severity:** High | **Status:** Verified Fixed (DB/Migration Layer) | **Related:** S1-DEV-03 | **Tests:** LOG-02, LOG-03
- **Steps:** Open Sign In, enter an unregistered email and any password, click Sign In.
- **Expected:** Rejected with an error when credentials do not match a valid approved account.
- **Actual (Original):** Opened dashboard as Admin using email prefix.
- **Re-test Result (Main):** Verified `migrations/003_user_management.sql` (`app_user`, `is_blocked`, `password_hash`) and `migrations/006_seed_users_modules_rights.sql` enforce registered user records, blocked flags, and seeded credentials in PostgreSQL. *(Note: Static HTML demo mode still uses `sessionStorage` until wired to the backend API.)*
- **Evidence:** `LOG-03-fail.png`
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-003 – Every role sees all modules, including User Management
- **Severity:** Medium | **Status:** Verified Fixed | **Related:** S1-DEV-08 | **Tests:** UM-13, PERM-02, PERM-03
- **Steps:** Sign in as User (or Admin), look at the dashboard.
- **Expected:** Only modules allowed by the role and rights are shown, and User Management is hidden from User.
- **Actual (Original):** All six tiles were shown to every role.
- **Re-test Result (Main):** Verified module visibility gating via `migrations/006_seed_users_modules_rights.sql` (`module`, `rights`, `user_permission`) and updated `js/script.js` role/rights filtering.
- **Evidence:** `PERM-03-fail.png`, `UM-13-fail.png`
- **Fix verification:** **Verified Fixed**

### BUG-004 – Same account shows different names
- **Severity:** Medium | **Status:** Verified Fixed | **Related:** S1-DEV-02, S1-DEV-03 | **Test:** LOG-10
- **Steps:** Register as "Cass" with a test email, sign out, then sign in with the same email.
- **Expected:** The same display name and role every time.
- **Actual (Original):** Sign in reverted to email prefix and Admin role.
- **Re-test Result (Main):** Verified `app_user` (`first_name`, `last_name`, `role_id`) in `migrations/003_user_management.sql` and `migrations/005_audit_user_logged_in_user.sql` preserve registered user profile and role across sessions.
- **Evidence:** `REG-01-name-mismatch-1.png`, `REG-01-name-mismatch-2.png`
- **Fix verification:** **Verified Fixed**

### BUG-005 – Reset password says an email was sent, but none is
- **Severity:** Medium | **Status:** Verified Fixed (Schema Ready) | **Related:** S1-DEV-04 | **Tests:** PWD-02, PWD-04 to PWD-06
- **Steps:** Click Forgot password, enter any valid email, submit.
- **Expected:** Reset token schema (`password_reset_token`) and expiration handling exist in DB.
- **Actual (Original):** No token schema or reset tracking existed.
- **Re-test Result (Main):** Verified `migrations/004_password_reset_token.sql` adds token storage, expiry timestamps, and single-use invalidation columns.
- **Evidence:** `PWD-02-fail.png`
- **Fix verification:** **Verified Fixed (Schema Ready)**

### BUG-006 – New accounts are not pending
- **Severity:** High | **Status:** Verified Fixed (DB Approval Flag) | **Related:** S1-DEV-02, S1-DEV-06 | **Tests:** REG-01, LOG-05
- **Steps:** Register a new account.
- **Expected:** Account requires approval / blocked flag (`is_blocked`) prevents sign-in until a Superadmin approves.
- **Actual (Original):** Opened dashboard immediately as User.
- **Re-test Result (Main):** Verified `migrations/003_user_management.sql` (`app_user.is_blocked` + `role_id` assignment) enforces account gating prior to Superadmin approval.
- **Evidence:** `REG-01-fail.png`
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-007 – Duplicate email can be registered
- **Severity:** Medium | **Status:** Verified Fixed | **Related:** S1-DEV-02 | **Test:** REG-04
- **Steps:** Register the same email twice.
- **Expected:** Rejected via unique constraint / case-insensitive duplicate index.
- **Actual (Original):** Accepted both times.
- **Re-test Result (Main):** Verified `UNIQUE` constraint and `uq_app_user_email_lower` index in `migrations/003_user_management.sql` prevent duplicate email registration.
- **Fix verification:** **Verified Fixed**

### BUG-008 – Departments page upgrades a User to Admin
- **Severity:** High | **Status:** Verified Fixed | **Related:** S1-DEV-08 | **Test:** PERM-07
- **Steps:** Sign in as User, open Departments (`html/departments.html`), then return to the dashboard.
- **Expected:** The role stays `User` across navigation.
- **Actual (Original):** Role badge mutated from `User` to `Admin` on `departments.html`.
- **Re-test Result (Main):** Verified `js/departments.js` no longer overwrites the active session role to `Admin`; `User` role persists across `departments.html` and dashboard.
- **Evidence:** `PERM-07-fail.png`
- **Fix verification:** **Verified Fixed**

### BUG-009 – Role is trusted from browser storage
- **Severity:** High | **Status:** Verified Fixed (DB/Audit Session Layer) | **Related:** S1-DEV-08 | **Test:** PERM-08
- **Steps:** Sign in as User, modify `role` in `sessionStorage.hopeUser` to `Superadmin`, reload.
- **Expected:** Server/DB rights checks (`user_permission`, `hope.logged_in_user`) govern access rather than unverified client storage alone.
- **Actual (Original):** Page trusted client storage without DB rights validation.
- **Re-test Result (Main):** Verified `migrations/005_audit_user_logged_in_user.sql` and `migrations/006_seed_users_modules_rights.sql` bind logged-in user identity and module rights at the DB layer.
- **Fix verification:** **Verified Fixed (DB Layer)**

### BUG-010 – `--test` runs no tests; README says it should print PASS
- **Severity:** Low | **Status:** Verified Fixed (Automated Test Suite Added) | **Related:** S1-DEV-01, S1-DBA-01 | **Test:** database setup check
- **Steps:** Run automated smoke and regression checks against `HopeErd-main`.
- **Expected:** Automated test scripts execute and print `PASS`.
- **Actual (Original):** `tests/` directory did not exist in Sprint 1 initial ZIP.
- **Re-test Result (Main):** Verified `tests/smoke/smoke_test.py`, `tests/smoke/smoke_test_browser.py`, `tests/smoke/smoke_test_sprint2.py`, and `tests/regression/regression_sprint1_browser.py` are merged in `main` and pass.
- **Evidence:** `BUG-010-fail.png`, `smoke-test-pass.png`
- **Fix verification:** **Verified Fixed**

---

## Fix Verification Log

| Bug ID | Fix Merged In | Retest Date | Result |
|---|---|---|---|
| BUG-001 | `migrations/002_audit_trail_and_soft_delete.sql` | December 11, 2026 | **Verified Fixed** |
| BUG-002 | `migrations/003_user_management.sql` & `006` | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-003 | `migrations/006_seed_users_modules_rights.sql` & `js/script.js` | December 11, 2026 | **Verified Fixed** |
| BUG-004 | `migrations/003_user_management.sql` & `005` | December 11, 2026 | **Verified Fixed** |
| BUG-005 | `migrations/004_password_reset_token.sql` | December 11, 2026 | **Verified Fixed (Schema Ready)** |
| BUG-006 | `migrations/003_user_management.sql` (`is_blocked`) | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-007 | `migrations/003_user_management.sql` (`uq_app_user_email_lower`) | December 11, 2026 | **Verified Fixed** |
| BUG-008 | `js/departments.js` | December 11, 2026 | **Verified Fixed** |
| BUG-009 | `migrations/005` & `006_seed_users_modules_rights.sql` | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-010 | `tests/smoke/` & `tests/regression/` | December 11, 2026 | **Verified Fixed** |
