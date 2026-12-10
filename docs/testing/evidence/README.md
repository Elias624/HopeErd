# Sprint 1 Test Evidence

**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 1

This folder holds the screenshots used in the Sprint 1 test cases and bug reports. Each file name starts with the test ID or bug ID it supports.

## How the screenshots were taken

- Windows, Google Chrome (Incognito window, so no earlier sign-in is kept).
- App served from the project root with `python -m http.server 8000` and opened at `http://localhost:8000/html/index.html#signin`.
- Made-up test data only (for example `test1@example.com`). No real passwords or real email addresses are shown.
- Each image shows the app and the address bar only.

## Screenshot list

| # | File | Test or bug | What it shows | Task PR |
|---|---|---|---|---|
| 1 | `LOG-04-pass.png` | LOG-04 | Sign In with empty fields shows "Enter a valid email address" and "Enter your password". | TST-02 |
| 2 | `LOG-04b-pass.png` | LOG-04b | Email `test123` shows the email error. Password shown as dots. | TST-02 |
| 3 | `LOG-03-fail.png` | LOG-03, BUG-002 | An unregistered email (`nobody@example.com`) opens the dashboard with the Admin badge and the name `nobody`. | TST-02 |
| 4 | `PERM-02-fail.png` | PERM-02, BUG-003 | Signed in as Admin: the Admin badge and all six tiles. | TST-04 |
| 5 | `PERM-03-fail.png` | PERM-03, BUG-003 | Signed in as User: the User badge and all six tiles, including User Management. | TST-04 |
| 5 | `UM-13-fail.png` | UM-13, BUG-003 | Same image as `PERM-03-fail.png`. | TST-03 |
| 6 | `PERM-07-fail.png` | PERM-07, BUG-008 | A User on the Departments page, with the badge showing Admin. | TST-04 |
| 6 | `PERM-07-fail-2.png` | PERM-07, BUG-008 | Back on the dashboard, the badge still shows Admin. | TST-04 |
| 7 | `REG-01-fail.png` | REG-01, BUG-006 | After Register, the dashboard opens at once as User ("Welcome back, Cass!"), with no pending step. | TST-02 |
| 7 | `REG-01-name-mismatch-1.png` | LOG-10, BUG-004 | Same image as `REG-01-fail.png`: the name is Cass. | TST-02 |
| 8 | `REG-01-name-mismatch-2.png` | LOG-10, BUG-004 | Signing in with the same email shows "Welcome back, test1!" (the email prefix) with the **Admin** badge, while Register gave User. | TST-02 |
| 9 | `PWD-02-fail.png` | PWD-02, BUG-005 | Reset screen says "We sent a secure reset link", but no email arrives. | TST-02 |
| 10 | `LOG-09-pass.png` | LOG-09 | Opening `#dashboard` while signed out shows the sign-in screen. | TST-02 |
| 11 | `BUG-001-fail.png` | BUG-001 | `FAILED 002_audit_trail_and_soft_delete.sql: syntax error at or near "-"`, taken before the local fix. | TST-06 |
| 12 | `BUG-001-local-patched.png` | BUG-001 | After correcting line 1 to `--` in the local copy only: all six migrations show `skip`, and `Get-Content` shows `-- 002:`. | TST-06 |
| 13 | `BUG-010-fail.png` | BUG-010 | `--test` prints only `skip` lines and `Done.`, with no PASS lines. Same image as `BUG-001-local-patched.png`. | TST-06 |
| 14 | `smoke-test-pass.png` | TST-05 | `python tests/smoke/smoke_test.py` shows "15 passed, 0 failed". | TST-05 |

## Files that belong in each pull request

| Task PR | Files |
|---|---|
| TST-02 | `LOG-04-pass.png`, `LOG-04b-pass.png`, `LOG-03-fail.png`, `REG-01-fail.png`, `REG-01-name-mismatch-1.png`, `REG-01-name-mismatch-2.png`, `PWD-02-fail.png`, `LOG-09-pass.png` |
| TST-03 | `UM-13-fail.png` |
| TST-04 | `PERM-02-fail.png`, `PERM-03-fail.png`, `PERM-07-fail.png`, `PERM-07-fail-2.png` |
| TST-05 | `smoke-test-pass.png` |
| TST-06 | `BUG-001-fail.png`, `BUG-001-local-patched.png`, `BUG-010-fail.png` |

## Privacy check before committing

- No password is visible (do not use the show/hide eye).
- No real email addresses and no other browser tabs.
- No `.env` contents or database password in any PowerShell screenshot. Crop those lines out.
