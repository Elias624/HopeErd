# Sprint 1 Permission Matrix Tests

**Task:** TST-04 – Permission matrix tests (Superadmin / Admin / User x each right), using registered and approved test users
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 1

## 1. Test Environment

Windows, Chrome, `http://localhost:8000/html/index.html#signin`, latest repo ZIP. Sign in as each role with the prototype buttons.

**Status key:** Pass, Fail, Blocked (feature not built yet).
**Source key:** **[Ran]** = you tested it. **[Checked]** = run in a headless browser on the repo ZIP; repeat it on your PC. **[Code]** = read from the code; confirm by running it.

> Expected results come from S1-DEV-07 and S1-DEV-08: tiles and actions follow the user's role and rights, and the server refuses what is not allowed.

## 2. Test Cases

| ID | Test | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|
| PERM-01 | Superadmin sees all module tiles | All tiles shown | [Checked] All six tiles shown. | Pass | |
| PERM-02 | Admin sees tiles that match assigned rights | Only permitted tiles | [Ran] All six tiles shown, although an Admin only has the right `JOBHIST_VIEW`. Only Customers, Products and Departments open pages. Sales, Reports and User Management do nothing when clicked. | **Fail** | PERM-02-fail.png |
| PERM-03 | User sees tiles that match assigned rights, no User Management | Only permitted tiles | [Ran] All six tiles shown, including User Management. Sales, Reports and User Management do nothing when clicked. | **Fail** | PERM-03-fail.png |
| PERM-04 | Open a module page while signed out (for example `html/customers.html`) | Redirected to sign in | [Checked] Redirected to the sign-in page. | Pass | |
| PERM-05 | User on Customers | View Active only. No Add, Edit or Delete. | [Code] Add and Edit are hidden and blocked for User. | Pass | |
| PERM-06 | User on Products | View Active only. No Add, Edit or Delete. | [Code] Add and Edit are hidden and blocked for User. | Pass | |
| PERM-07 | User on Departments | Same limits as above | [Checked] A User who opens Departments is shown as **Admin**, and the dashboard badge stays Admin afterwards. | **Fail** | PERM-07-fail.png |
| PERM-08 | Role cannot be changed from the browser | Server refuses a changed role | [Code] The role is read from browser storage with no server check. Editing it gives higher access. | **Fail** | |
| PERM-09 | User opens User Management by address | Refused | No User Management page exists. | Blocked | |
| PERM-10 | Rights changed in the rights dialog take effect | New rights apply | No rights dialog exists. | Blocked | |
| PERM-11 | Unauthorized request is rejected by the server | Server refuses | No server in the prototype. | Blocked | |

## 3. Permission Matrix: Main Page Tiles

| Module | Superadmin | Admin | User | What happens on click |
|---|---|---|---|---|
| Customers | Shown | Shown | Shown | Opens Customers |
| Products | Shown | Shown | Shown | Opens Products |
| Departments | Shown | Shown | Shown | Opens Departments |
| Sales | Shown | Shown | Shown | Nothing |
| Reports | Shown | Shown | Shown | Nothing |
| User Management | Shown | Shown | Shown | Nothing |

Expected: each role sees only the modules its rights allow. Actual: every role sees all six.

## 4. Summary of Results

| Result | Count |
|---|---|
| Pass | 4 |
| Fail | 4 |
| Blocked | 3 |
| **Total** | **11** |

## 5. Notes

- Add, Edit and Delete per module are only partly built (Customers, Products, Departments). A full action-by-action grid can be run once the rights dialog (S1-DEV-07) exists.
