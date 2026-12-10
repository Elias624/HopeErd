# Sprint 1 Test Cases: Register, Login/Logout, Set and Reset Password

**Task:** TST-02 – Test cases: register, login and logout, set and reset password (expired and reused token)
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 1

## 1. Test Environment

| Item | Details |
|---|---|
| Operating system | Windows |
| Browser | Google Chrome |
| Application | HopeErD front end (latest repo ZIP), served with `python -m http.server 8000` from the project root |
| URL | `http://localhost:8000/html/index.html#signin` |
| Database | PostgreSQL 18 (`hope_erp`), migrations with `python run_migrations.py --test` |
| Test data | Test accounts only. No real passwords are recorded here. |

**Status key:** Pass, Fail, Blocked (feature not built yet), Not run.
**Source key:** **[Ran]** = you tested it in your browser. **[Checked]** = run in a headless browser on the repo ZIP (not on your PC); repeat it on your PC and add a screenshot. **[Code]** = read from `js/script.js`; confirm by running it.

> Expected results come from the acceptance criteria in S1-DEV-02, S1-DEV-03 and S1-DEV-04 and the Sprint 1 Test Plan.

## 2. Register

| ID | Test | Steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|---|
| REG-01 | Register with valid details | Open Register, enter first and last name, valid email, password (8+ characters) and matching confirmation, submit. | Account is saved with status **pending** and cannot sign in until approved. | [Ran] Opens the dashboard right away as role User, with no pending step. | **Fail** | REG-01-fail.png |
| REG-02 | Empty name fields | Leave first or last name empty, submit. | Error message, no account. | [Code] "Please enter your first and last name." | Pass | |
| REG-03 | Invalid email | Enter `abc` as the email, submit. | Error message. | [Code] "Enter a valid email address". | Pass | |
| REG-04 | Duplicate email | Register the same email twice. | Rejected with a clear message. | [Code] No duplicate check. The second registration also succeeds. | **Fail** | |
| REG-05 | Short password | Enter a password under 8 characters. | Error message. | [Code] "Password must be at least 8 characters." | Pass | |
| REG-06 | Password confirmation mismatch | Enter different values in Password and Confirm. | Error message. | [Code] "Passwords do not match." | Pass | |

## 3. Login and Logout

| ID | Test | Steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|---|
| LOG-01 | Sign in with valid credentials | Enter a registered email and correct password. | Goes to the main page. | [Ran] Opens the dashboard. | Pass | |
| LOG-02 | Wrong password | Enter a registered email and a wrong password. | Rejected with an error. | [Code] Any non-empty password is accepted. | **Fail** | |
| LOG-03 | Unregistered email | Enter an email that was never registered and any password. | Rejected with an error. | [Ran] Signs in and opens the dashboard. The latest code gives role **Admin**. The earlier build gave **User**. | **Fail** | LOG-03-fail.png |
| LOG-04 | Empty fields | Click Sign In with both fields empty. | Error for each field. | [Ran] "Enter a valid email address" and "Enter your password". | Pass | LOG-04-pass.png |
| LOG-04b | Invalid email format | Enter `test123` as the email and any password. | "Enter a valid email address". | [Ran] Message shown. | Pass | LOG-04b-pass.png |
| LOG-05 | Pending user cannot sign in | Register a new account, then sign in with it. | Access refused. | [Code] No status check. Signs in. | **Fail** | |
| LOG-06 | Blocked user cannot sign in | Block a user, then try to sign in as them. | Access refused. | Blocking is not built yet. | Blocked | |
| LOG-07 | Sign out | Click Sign out on the dashboard. | Returns to the sign-in screen. | [Checked] Returns to the sign-in screen. | Pass | |
| LOG-08 | Back button after sign out | Sign out, press the browser Back button. | Dashboard does not reopen. | [Checked] After Back, the sign-in screen is shown, not the dashboard. | Pass | |
| LOG-09 | Dashboard without signing in | Signed out, open `.../html/index.html#dashboard`. | Redirected to sign in. | [Checked] The sign-in screen is shown (the address bar still says `#dashboard`). | Pass | |
| LOG-10 | Display name is consistent | Register as "Cass", then sign in with the same email. | The same name every time. | [Ran] Register shows **Cass** with role User. Sign In with the same email shows the email prefix (`test1`) with role **Admin**. | **Fail** | REG-01-name-mismatch-1.png, REG-01-name-mismatch-2.png |

## 4. Set Password and Reset Password

| ID | Test | Steps | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|---|
| PWD-01 | Set a new password on first login | Sign in with a temporary password. | Must set a new password before continuing. | No set-password screen exists. | Blocked | |
| PWD-02 | Request a reset (registered email) | Forgot password, enter an email, submit. | A reset email with a link is sent. | [Ran] No email arrives. [Checked] The screen says "We sent a secure reset link to <email>" for any valid email. | **Fail** | |
| PWD-03 | Request a reset (unregistered email) | Enter an email that is not registered. | Same message as for a registered email. | [Checked] Same message for every valid email. | Pass | |
| PWD-04 | Use a valid reset token | Open the reset link, set a new password. | Password changes. | No token or reset form exists. | Blocked | |
| PWD-05 | Use an **expired** token | Open a link after it expires. | Rejected. | No token or reset form exists. | Blocked | |
| PWD-06 | Use a **reused** token | Use the same link twice. | Second use is rejected. | No token or reset form exists. | Blocked | |

## 5. Summary of Results

| Result | Count |
|---|---|
| Pass | 11 |
| Fail | 7 |
| Blocked | 5 |
| Not run | 0 |
| **Total** | **23** |

## 6. Notes

- The app is a front-end prototype: it keeps the signed-in user in the browser and has no server (the sign-in code says "Prototype only"). Acceptance criteria that need a server (pending approval, hashed passwords, reset tokens) cannot pass yet.
- Findings are logged in the Sprint 1 bug reports (TST-06).
