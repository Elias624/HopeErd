# Sprint 1 - S1-SM-02: Sprint 1 board: stories with acceptance criteria; module-to-sprint map

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 1 of 4 (weeks 1-2 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-11-09 to Fri 2026-11-20  
**Task ID:** S1-SM-02  
**Due:** sprint day 1  
**Sprint goal:** Users can register, be approved, sign in, and be managed with per-action rights (User Management module).

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Statuses below were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 2. Sprint 1 planning notes and board (S1-SM-02)

### Planning meeting

- **Date:** Mon 2026-11-09 *(confirm)*  
- **Attendees:** Resa Tulauan, Rhian Burasca, Katrice Bughaw, Archie Deloya, Cassandra Garbosa *(confirm)*  
- **Capacity notes:** ____ *(add absences or exams if any)*

### Sprint calendar (all four sprints, 8 weeks)

| Sprint | Weeks | Dates | Main module |
|---|---|---|---|
| 1 | 1-2 | 2026-11-09 to 2026-11-20 | User Management and sign-in |
| 2 | 3-4 | 2026-11-23 to 2026-12-04 | Customer, Product, price history |
| 3 | 5-6 | 2026-12-07 to 2026-12-18 | Human Resources |
| 4 | 7-8 | 2026-12-21 to 2027-01-01 | Sales, Reports |

### Sprint goal

Users can register, be approved, sign in, and be managed with per-action rights (User Management module).

### Scope

30 tasks, one PR each: Developer 8, DB Admin 6, Tester 6, UI/UX Designer 5, Scrum Master 5.

### Dependencies to watch

- DBA migrations (S1-DBA-03, S1-DBA-05) must land before the login, User Management and rights PRs (S1-DEV-03 to 08) can be tested.
- Wireframes (S1-UIX-02, S1-UIX-03) and mockups (S1-UIX-04) should reach the developers before S1-DEV-05 (day 8).
- Tester work (S1-TST-02 to 06) follows the dev PRs, so reviews must not wait.

### Module-to-sprint map (all six guide modules inside the 8-week limit)

| Module (from the guide) | Sprint | Weeks |
|---|---|---|
| User Management and sign-in (rights, approval, audit) | Sprint 1 | 1-2 |
| Customer | Sprint 2 | 3-4 |
| Product (with price history) | Sprint 2 | 3-4 |
| Human Resources (department, job, employee, job history) | Sprint 3 | 5-6 |
| Sales (with payments and balances) | Sprint 4 | 7-8 |
| Reports (7 reports) and audit log viewer | Sprint 4 | 7-8 |

### Sprint 1 board (status checked on 2026-12-10)

| Task ID | Role | Owner | Task (one PR) | Due (day) | Status | PR | Note |
|---|---|---|---|---|---|---|---|
| S1-DEV-01 | Developer | Rhian Burasca, Katrice Bughaw | Project scaffold: app skeleton, env config, DB connection | 2 | In progress | - | HTML/CSS/JS prototype only; no backend or DB connection |
| S1-DEV-02 | Developer | Rhian Burasca, Katrice Bughaw | Register user form and API (new users start as pending) | 4 | In progress | - | Form exists; no API, no pending status (BUG-006, BUG-007) |
| S1-DEV-03 | Developer | Rhian Burasca, Katrice Bughaw | Login and logout with session handling; password hashing; blocked users cannot sign in | 6 | In progress | - | Sign-in accepts any password (BUG-002) |
| S1-DEV-04 | Developer | Rhian Burasca, Katrice Bughaw | Reset password: request, emailed token, reset form | 7 | In progress | - | No token or email (BUG-005) |
| S1-DEV-05 | Developer | Rhian Burasca, Katrice Bughaw | User Management screen | 8 | Not started | - | No page; sidebar link is "soon" |
| S1-DEV-06 | Developer | Rhian Burasca, Katrice Bughaw | Superadmin: approve pending users, designate admins, last-superadmin guard | 8 | Not started | - |  |
| S1-DEV-07 | Developer | Rhian Burasca, Katrice Bughaw | Rights dialog by module, logged in audit_log | 9 | Not started | - |  |
| S1-DEV-08 | Developer | Rhian Burasca, Katrice Bughaw | Main page by role and rights, plus server-side permission check | 9 | In progress | - | Tiles shown, but not by rights (BUG-003, BUG-009) |
| S1-DBA-01 | DB Admin | Archie Deloya | Team database setup, migration runner, setup README | 2 | Merged | [#11](https://github.com/theresatulauan0401-netizen/HopeErd/pull/11) | 2026-11-16 |
| S1-DBA-02 | DB Admin | Archie Deloya | Migration: HOPE base tables and sample data | 3 | Merged | [#12](https://github.com/theresatulauan0401-netizen/HopeErd/pull/12) | 2026-11-16 |
| S1-DBA-03 | DB Admin | Archie Deloya | Migration: app_user, role, module, rights, user_permission | 4 | Merged | [#15](https://github.com/theresatulauan0401-netizen/HopeErd/pull/15) | 2026-11-18 (plan still says Not started) |
| S1-DBA-04 | DB Admin | Archie Deloya | Migration: password reset token table | 5 | Merged | [#17](https://github.com/theresatulauan0401-netizen/HopeErd/pull/17) | 2026-11-18 |
| S1-DBA-05 | DB Admin | Archie Deloya | Seed data: superadmins, modules, 36 rights, roles | 5 | Merged | [#19](https://github.com/theresatulauan0401-netizen/HopeErd/pull/19) | 2026-11-20 |
| S1-DBA-06 | DB Admin | Archie Deloya | audit_user() records the logged-in user; test it | 8 | Merged | [#18](https://github.com/theresatulauan0401-netizen/HopeErd/pull/18) | 2026-11-20; SQL test file missing (BUG-010) |
| S1-TST-01 | Tester | Cassandra Garbosa | Sprint 1 test plan and acceptance criteria | 3 | Merged | [#20](https://github.com/theresatulauan0401-netizen/HopeErd/pull/20) | 2026-11-23 (1 day after sprint end) |
| S1-TST-02 | Tester | Cassandra Garbosa | Test cases: register, login/logout, set and reset password | 7 | Merged | [#81](https://github.com/theresatulauan0401-netizen/HopeErd/pull/81) | 2026-12-10 |
| S1-TST-03 | Tester | Cassandra Garbosa | Test cases: User Management | 8 | Merged | [#82](https://github.com/theresatulauan0401-netizen/HopeErd/pull/82) | 2026-12-10 |
| S1-TST-04 | Tester | Cassandra Garbosa | Permission matrix tests | 9 | Merged | [#83](https://github.com/theresatulauan0401-netizen/HopeErd/pull/83) | 2026-12-10 |
| S1-TST-05 | Tester | Cassandra Garbosa | Automated smoke test: login and main page | 9 | Merged | [#84](https://github.com/theresatulauan0401-netizen/HopeErd/pull/84) | 2026-12-10 |
| S1-TST-06 | Tester | Cassandra Garbosa | Bug reports and fix verification | 9 | Merged | [#85](https://github.com/theresatulauan0401-netizen/HopeErd/pull/85) | 2026-12-10; 10 bugs open |
| S1-UIX-01 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Design system: colors, typography, core components | 2 | Done (no evidence) | - | Plan says Done; add Figma link |
| S1-UIX-02 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Wireframes: login, register, set/reset password | 3 | In progress | - | Task card only |
| S1-UIX-03 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Wireframes: main page, User Management, Rights dialog | 4 | In progress | - | Task card only |
| S1-UIX-04 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Hi-fi mockups and developer handoff notes | 6 | Not started | - | Task card only |
| S1-UIX-05 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Usability review of built screens and fix list | 9 | Not started | - | Task card only |
| S1-SM-01 | Scrum Master | Resa Tulauan | Repo setup: branch protection, PR and issue templates | 1 | In review | this PR | Templates added; branch protection still to switch on |
| S1-SM-02 | Scrum Master | Resa Tulauan | Sprint 1 board and module-to-sprint map | 1 | In review | this PR |  |
| S1-SM-03 | Scrum Master | Resa Tulauan | Team working agreement, Definition of Done, role guide | 2 | In review | this PR | team-working-agreement.md |
| S1-SM-04 | Scrum Master | Resa Tulauan | Mid-sprint check notes and impediment log | 5 | In review | this PR |  |
| S1-SM-05 | Scrum Master | Resa Tulauan | Sprint 1 review and retrospective report | 10 | In review | this PR |  |

### User stories and acceptance criteria (Developer tasks)

**S1-DEV-01** - As a developer, I want a running app skeleton with environment config and a database connection, so the whole team builds on one base.

- [ ] App starts by following the README on a clean machine
- [ ] Database settings come from environment config; no credentials are committed
- [ ] A connection check succeeds against the team database

**S1-DEV-02** - As a new user, I want to register, so I can request access to the system.

- [ ] Form validates required fields and rejects a duplicate username or email
- [ ] The saved account has status pending
- [ ] A pending user cannot log in until approved

**S1-DEV-03** - As a registered user, I want to log in and out securely, so my account stays protected.

- [ ] Passwords are stored hashed, never as plain text
- [ ] First login goes through the set-password step
- [ ] Blocked users cannot sign in and see a clear message; logout ends the session

**S1-DEV-04** - As a user who forgot my password, I want to reset it by email, so I can get back in.

- [ ] Request creates a one-time token stored hashed with an expiry
- [ ] The emailed link opens the reset form
- [ ] Expired or already-used tokens are rejected

**S1-DEV-05** - As an admin, I want a User Management screen, so I can maintain user accounts.

- [ ] User list, Add User, Edit User and Block/Unblock work
- [ ] Admin manages Users only; Superadmin accounts are hidden from Admin
- [ ] The server rejects actions the account has no right for

**S1-DEV-06** - As a superadmin, I want to approve pending users and designate admins, so access stays controlled.

- [ ] Pending users can be approved and admins can be designated
- [ ] Removing or disabling the last remaining superadmin is refused with an error and nothing changes

**S1-DEV-07** - As an admin or superadmin, I want to assign per-action rights by module, so each user can only do what they are allowed to.

- [ ] Dialog lists rights for Customer, Product, Human Resources, Sales and Reports
- [ ] Module checkbox and All/None controls work
- [ ] Every rights change is written to audit_log

**S1-DEV-08** - As a user, I want a main page that matches my role and rights, so I only see what I can use.

- [ ] Sidebar and module tiles follow role and rights
- [ ] Opening a module URL without the right is blocked on the server, not only hidden

### Decisions made in planning

| # | Decision | Owner | Date |
|---|---|---|---|
| 1 | One task in the Task Plan = one PR; PR title starts with the task ID | Resa Tulauan | 2026-11-09 |
| 2 | Database is built only from numbered migrations with `run_migrations.py` (no Docker) | Archie Deloya | 2026-11-09 |
| 3 | No passwords in the repo; seeded superadmins set their first password through a one-time link | Archie Deloya | 2026-11-09 |
| 4 | The Task Plan spreadsheet is the source of truth for status | Resa Tulauan | 2026-11-09 |
