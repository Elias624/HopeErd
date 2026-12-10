# S1-SM-05 – Sprint 1 review and retrospective report

| Field | Value |
|---|---|
| Task ID | S1-SM-05 |
| Sprint / week | 1 / 2 |
| Role / owner | Scrum Master – Resa Tulauan |
| Due | Sprint day 10 |
| Source of figures | Sprint Task Plan sheet (Sprint 1 rows) and the HopeErd repository README |
| Counting rule | A task is complete when its status is Merged or Done |

Items marked **[confirm]** need the team’s input at the retro meeting before this report is submitted.

## 1. Sprint goal and outcome

**Goal:** give HOPE, Inc. ERP a secure foundation: a shared database with an audit trail, user registration, login and password reset, User Management, rights by module, and a role-based main page.

**Outcome: partially met.** The database part is delivered and merged. The application part (register, login, reset, User Management, rights dialog, main page) is built but is In review with no PR links, so it cannot yet be accepted or demonstrated.

## 2. Results by role

| Role | Member | Planned | Complete | In review | In progress | Not started |
|---|---|---|---|---|---|---|
| Developer | Rhian Burasca | 8 | 0 | 8 | 0 | 0 |
| DB Admin | Archie Deloya | 6 | 5 | 0 | 0 | 1 |
| Tester | Cassandra Garbosa | 6 | 2 | 4 | 0 | 0 |
| UI/UX | Katrice Bughaw | 5 | 1 | 0 | 2 | 2 |
| Scrum Master | Resa Tulauan | 5 | 4 | 0 | 0 | 1 (this report) |
| **Total** | | **30** | **12** | **12** | **2** | **4** |

## 3. Sprint review: what was delivered

- **Database:** six migrations (base tables and sample data; audit trail and soft delete; user management tables; password reset tokens; `audit_user()` recording the logged-in user; seed of roles, 5 modules, 36 rights and one superadmin per member) run from one script. PRs #11, #12, #17, #18 and #19 are merged.
- **Testing:** the Sprint 1 test plan and the register, login and password test cases are Done (PRs #20 and #81). User Management tests, the permission matrix, the smoke test and bug-report verification are In review (PRs #82 to #85).
- **Process:** branch protection, PR and issue templates, the Sprint 1 board with acceptance criteria, the working agreement, Definition of Done, role guide and the mid-sprint check are Done.
- **Design:** the design system is Done. Wireframes are in progress.
- **Not demonstrable yet:** login, registration, password reset, User Management, rights dialog and main page.

## 4. Carryover into Sprint 2 (17 tasks)

| Group | Tasks | What is needed |
|---|---|---|
| Awaiting review or merge (12) | S1-DEV-01 to 08; S1-TST-03 to 06 | Open PRs for the dev tasks and paste the links; reviewers merge |
| In progress (2) | S1-UIX-02, S1-UIX-03 | Finish wireframes |
| Not started (3) | S1-DBA-03, S1-UIX-04, S1-UIX-05 | DBA-03: confirm, since `003_user_management.sql` already exists in the repo. UIX-04 and 05: hi-fi mockups, handoff notes, usability review |

## 5. Retrospective

**What went well**

- The database foundation was delivered early and consistently: five of six DB Admin tasks merged, and one script gives every member the same database.
- Testing started before the build. Sprint 2 test cases are already drafted (PRs #86 to #91).
- Governance was in place from day 1: branch protection, templates, board, working agreement, Definition of Done.

**What did not go well**

- All 8 developer tasks are In review with no PR link, so the work cannot be traced or demonstrated.
- Review backlog: 18 tasks across Sprints 1 and 2 are In review (8 developer, 10 tester). Only the 10 tester PRs have links.
- UI/UX handoff is behind the build: wireframes are still in progress and the hi-fi mockups and usability review have not started, while the screens they describe are already built.
- Ownership was unclear: the sheet assigned developer tasks to two people and UI/UX tasks to three. Roles are now fixed (Rhian = Developer, Katrice = UI/UX) and the sheet must be updated.
- Status drift: S1-DBA-03 shows Not started although its migration is in the repo.

**Impediments**

| ID | Impediment | Effect |
|---|---|---|
| I-1 | One developer carries all 8 dev tasks per sprint | Sprint 1 dev work not yet accepted; Sprints 2 to 4 at risk |
| I-2 | No agreed reviewer or review turnaround for PRs | 18 tasks waiting in review |
| I-3 | Hi-fi mockups and handoff notes not delivered | Developers build without final designs; rework risk |
| I-4 | Sheet not kept in step with GitHub | Progress cannot be read reliably |

**For the retro meeting [confirm]:** What slowed the developer PRs? Which review rule would clear the backlog fastest? What should each role hand to the next, and by which sprint day?

**Retro actions:** the 8 proposed actions are tracked in S2-SM-02.

## 6. Velocity

The team plans in tasks (one task = one PR), not story points.

- Sprint 1: 30 planned, 12 complete (40%).
- With this report accepted: 13 complete (43%).
- A further 12 tasks (40%) are In review and would complete once merged.
