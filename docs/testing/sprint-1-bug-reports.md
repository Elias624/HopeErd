# Sprint 1 Bug Reports and Fix Verification

**Task:** TST-06 – Bug reports and fix verification
**Prepared by:** Cassandra Garbosa (Tester)
**Environment:** Windows, Chrome, `http://localhost:8000/html/index.html`, latest repo ZIP, PostgreSQL 18, Python 3.15

Fix verification stays **Pending** until the developers report a fix and the test is repeated.

---

### BUG-001 – Migration 002 fails with a syntax error
- **Severity:** High | **Status:** Open (still present in the latest ZIP) | **Related:** S1-DBA-02
- **Steps:** Create an empty `hope_erp` database, set `.env`, run `python run_migrations.py --test`.
- **Expected:** All 6 migrations apply and both tests pass.
- **Actual:** 001 applies, then 002 fails: `syntax error at or near "-"`. Line 1 of `migrations/002_audit_trail_and_soft_delete.sql` starts with `- 002:` instead of `-- 002:`.
- **Suggested fix:** Change line 1 to start with `--`.
- **Tester note:** To keep testing, line 1 was corrected to `--` in the tester's local copy only. With that change all six migrations apply (`skip` on re-run). The repository file is not changed.
- **Evidence:** BUG-001-fail.png (error), BUG-001-local-patched.png (local copy after the fix)
- **Fix verification:** Pending

### BUG-002 – Sign in accepts any email and any password
- **Severity:** High | **Status:** Open | **Related:** S1-DEV-03 | **Tests:** LOG-02, LOG-03
- **Steps:** Open Sign In, enter an unregistered email and any password, click Sign In.
- **Expected:** Rejected with an error.
- **Actual:** Opens the dashboard as role Admin, named after the email prefix. (An earlier build showed role User.)
- **Evidence:** LOG-03-fail.png
- **Fix verification:** Pending

### BUG-003 – Every role sees all modules, including User Management
- **Severity:** Medium | **Status:** Open | **Related:** S1-DEV-08 | **Tests:** UM-13, PERM-02, PERM-03
- **Steps:** Sign in as User (or Admin), look at the dashboard.
- **Expected:** Only modules allowed by the role and rights are shown, and User Management is hidden from User.
- **Actual:** All six tiles are shown to every role. The Sales, Reports and User Management tiles do nothing when clicked.
- **Evidence:** PERM-03-fail.png, UM-13-fail.png
- **Fix verification:** Pending

### BUG-004 – Same account shows different names
- **Severity:** Medium | **Status:** Open | **Related:** S1-DEV-02, S1-DEV-03 | **Test:** LOG-10
- **Steps:** Register as "Cass" with a test email, sign out, then sign in with the same email.
- **Expected:** The same name every time.
- **Actual:** After Register the name is "Cass" and the role is User. After Sign In with the same email the name is the email prefix (`test1`) and the role is Admin, because sign in does not look up the registered account.
- **Evidence:** REG-01-name-mismatch-1.png, REG-01-name-mismatch-2.png
- **Fix verification:** Pending

### BUG-005 – Reset password says an email was sent, but none is
- **Severity:** Medium | **Status:** Open | **Related:** S1-DEV-04 | **Tests:** PWD-02, PWD-04 to PWD-06
- **Steps:** Click Forgot password, enter any valid email, submit.
- **Expected:** A reset email with a link is sent, and the link opens a reset form that rejects expired or reused tokens.
- **Actual:** The screen says "We sent a secure reset link" for any email. No email, token or reset form exists.
- **Fix verification:** Pending

### BUG-006 – New accounts are not pending
- **Severity:** High | **Status:** Open | **Related:** S1-DEV-02, S1-DEV-06 | **Tests:** REG-01, LOG-05
- **Steps:** Register a new account.
- **Expected:** Status pending, cannot sign in until a Superadmin approves.
- **Actual:** Opens the dashboard right away as role User.
- **Fix verification:** Pending

### BUG-007 – Duplicate email can be registered
- **Severity:** Medium | **Status:** Open | **Related:** S1-DEV-02 | **Test:** REG-04
- **Steps:** Register the same email twice.
- **Expected:** Rejected with a clear message.
- **Actual:** Accepted both times.
- **Fix verification:** Pending

### BUG-008 – Departments page upgrades a User to Admin
- **Severity:** High | **Status:** Open | **Related:** S1-DEV-08 | **Test:** PERM-07
- **Steps:** Sign in as User, open Departments, then return to the dashboard.
- **Expected:** The role stays User.
- **Actual:** Role badge changes from User to Admin on the Departments page, and the dashboard badge stays Admin afterwards (confirmed in a headless browser run).
- **Evidence:** PERM-07-fail.png
- **Fix verification:** Pending

### BUG-009 – Role is trusted from browser storage
- **Severity:** High | **Status:** Open | **Related:** S1-DEV-08 | **Test:** PERM-08
- **Steps:** Sign in as User, open the browser tools (F12), Application, Session Storage, change `role` in `hopeUser` to `Superadmin`, reload.
- **Expected:** The change has no effect, because the server checks the role.
- **Actual (from the code):** The page trusts the stored role. (Confirm in the browser.)
- **Fix verification:** Pending

### BUG-010 – `--test` runs no tests; README says it should print PASS
- **Severity:** Low | **Status:** Open | **Related:** S1-DEV-01, S1-DBA-01 | **Test:** database setup check
- **Steps:** Run `python run_migrations.py --test` after the migrations are applied.
- **Expected (README step 5):** `PASS` for both tests.
- **Actual:** Only `skip` lines and `Done.`. No `PASS` lines appear, because the script runs `tests/*.sql` and the repository has no `tests/` folder with SQL files.
- **Suggested fix:** Add the test SQL files to `tests/`, or correct the README.
- **Evidence:** BUG-010-fail.png
- **Fix verification:** Pending

---

## Fix Verification Log

| Bug ID | Fix reported by / date | Retest date | Result |
|---|---|---|---|
| BUG-001 | | | Pending |
| BUG-002 | | | Pending |
| BUG-003 | | | Pending |
| BUG-004 | | | Pending |
| BUG-005 | | | Pending |
| BUG-006 | | | Pending |
| BUG-007 | | | Pending |
| BUG-008 | | | Pending |
| BUG-009 | | | Pending |
| BUG-010 | | | Pending |
