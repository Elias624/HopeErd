# Sprint 1 Test Cases: User Management

**Task:** TST-03 – Test cases: User Management (add, edit, block/unblock, approve, designate admin; Admin cannot see or edit Superadmin)
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 1

## 1. Test Environment

Same as TST-02: Windows, Chrome, `http://localhost:8000/html/index.html#signin`, latest repo ZIP. Use the prototype buttons (Superadmin, Admin, User) to sign in as each role.

**Status key:** Pass, Fail, Blocked (feature not built yet), Not run.
**Source key:** **[Ran]** = you tested it. **[Checked]** = run in a headless browser on the repo ZIP; repeat it on your PC.

> Expected results come from the acceptance criteria in S1-DEV-05 and S1-DEV-06 and the Sprint 1 Test Plan.

## 2. Test Cases

| ID | Test | Steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|---|
| UM-01 | Open the user list | Sign in as Admin, click the User Management tile. | User list with role and status. | [Checked] Clicking the tile does nothing. There is no User Management screen. | Blocked | |
| UM-02 | Add a user | Add User with valid details. | User appears in the list. | No screen. | Blocked | |
| UM-03 | Add a user with invalid or duplicate email | Try `abc`, then an existing email. | Error, no user created. | No screen. | Blocked | |
| UM-04 | Edit a user | Change a user's name, save. | Change is saved. | No screen. | Blocked | |
| UM-05 | Block a user | Block an active user. | Status Blocked, user cannot sign in. | No screen. | Blocked | |
| UM-06 | Unblock a user | Unblock the user. | Status Active, user can sign in. | No screen. | Blocked | |
| UM-07 | Superadmin approves a pending user | Sign in as Superadmin, approve a pending user. | Status Active. | No approval screen. Registered users are never pending. | Blocked | |
| UM-08 | Admin cannot approve | Sign in as Admin, try to approve. | Not allowed. | No approval screen. | Blocked | |
| UM-09 | Designate an Admin | Make a user an Admin. | User gets the Admin role. | No screen. | Blocked | |
| UM-10 | Admin cannot see Superadmin accounts | Admin opens the user list. | Superadmins are not listed. | No screen. | Blocked | |
| UM-11 | Admin cannot edit Superadmin accounts | Admin tries to edit or block a Superadmin. | Rejected. | No screen. | Blocked | |
| UM-12 | Last Superadmin cannot be disabled | Try to block or remove the only Superadmin. | Prevented with a message. | No screen. | Blocked | |
| UM-13 | User cannot reach User Management | Sign in as User, look at the dashboard. | Tile hidden or access refused. | [Ran] The User Management tile is shown to the User role (and to every role). | **Fail** | UM-13-fail.png |
| UM-14 | Actions are recorded | After add, edit, block, check the audit log. | Each action recorded with who and when. | No audit screen. | Blocked | |

## 3. Summary of Results

| Result | Count |
|---|---|
| Pass | 0 |
| Fail | 1 |
| Blocked | 13 |
| **Total** | **14** |

## 4. Notes

- The User Management screen, approval and designate-admin actions (S1-DEV-05 and S1-DEV-06) are not in the repo yet. Their task files still show "Not started". Re-run UM-01 to UM-12 and UM-14 when they are merged.
