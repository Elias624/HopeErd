# Sprint 1 - S1-SM-04: Mid-sprint check notes and impediment log

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 1 of 4 (weeks 1-2 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-11-09 to Fri 2026-11-20  
**Task ID:** S1-SM-04  
**Due:** sprint day 5  
**Sprint goal:** Users can register, be approved, sign in, and be managed with per-action rights (User Management module).

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Statuses below were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 4. Mid-sprint check and impediment log (S1-SM-04)

Held on sprint day 5 (Fri 2026-11-13). Status on day 5 is taken from the commit history.

### Tasks due by day 5

| Task ID | Role | Task | Due (day) | Status on day 5 (2026-11-13) |
|---|---|---|---|---|
| S1-DEV-01 | Developer | Project scaffold, env config, DB connection | 2 | Front-end prototype only (merged 2026-11-10); no DB connection |
| S1-DEV-02 | Developer | Register user form and API | 4 | Form only, no API |
| S1-DBA-01 | DB Admin | Team database setup, migration runner, README | 2 | Not merged (merged day 6, 2026-11-16) |
| S1-DBA-02 | DB Admin | Base tables and sample data | 3 | Not merged (merged day 6) |
| S1-DBA-03 | DB Admin | app_user, role, module, rights, user_permission | 4 | Not merged (merged day 8, 2026-11-18) |
| S1-DBA-04 | DB Admin | Password reset token table | 5 | Not merged (merged day 8) |
| S1-DBA-05 | DB Admin | Seed data | 5 | Not merged (merged day 10, 2026-11-20) |
| S1-TST-01 | Tester | Test plan and acceptance criteria | 3 | Not merged (merged 2026-11-23) |
| S1-UIX-01 | UI/UX | Design system | 2 | Plan says Done; no file in repo |
| S1-UIX-02 | UI/UX | Wireframes: login, register, password | 3 | In progress |
| S1-UIX-03 | UI/UX | Wireframes: main page, User Management, Rights | 4 | In progress |
| S1-SM-01 to 04 | Scrum Master | Repo setup, board, agreement, mid-sprint check | 1-5 | Board drafted; templates and agreement not yet in repo |

### Mid-sprint check notes

- **Date:** Fri 2026-11-13 *(confirm)*   **Attendees:** whole team *(confirm)*
- **On track / behind / ahead?** Behind. Nothing from the DBA, Tester or SM lines was merged by day 5; the only merged work was the front-end prototype.
- **Tasks at risk of missing their due day:** S1-DEV-03 to 08 (no backend and the user tables not yet merged), S1-UIX-04 (mockups due day 6, wireframes still in progress).
- **Scope changes agreed:** none.
- **Decisions:** DBA migrations take priority in week 2 because every login and rights task depends on them; developers start the backend scaffold in parallel.

### Impediment log

| # | Date raised | Impediment | Affects (Task ID) | Owner | Action | Status | Resolved on |
|---|---|---|---|---|---|---|---|
| 1 | 2026-11-13 | User Management tables (S1-DBA-03) not merged although due day 4; login and rights work depends on them | S1-DBA-03, S1-DEV-03 to 08 | Archie Deloya | Ship migration 003 | Resolved | 2026-11-18 (PR #15) |
| 2 | 2026-11-13 | No backend: the app has no server, API or database connection, so every Developer task can only be a prototype | S1-DEV-01 to 08 | Rhian Burasca, Katrice Bughaw | Choose a backend (for example Python Flask, since the repo already uses Python and psycopg2) and build S1-DEV-01 | Open | |
| 3 | 2026-11-13 | Task Plan status out of date (S1-DBA-03 shows Not started after merge; Developer tasks show In review with no PR) | All roles | Resa Tulauan | Each member updates their own row the day a PR merges | Open | |
| 4 | 2026-11-13 | UI/UX deliverables (wireframes, mockups) are not in the repo, so developers have no handoff | S1-UIX-01 to 05, S1-DEV-05 to 07 | UI/UX team | Link Figma frames in each task card and the Task Plan | Open | |
| 5 | 2026-11-20 | `run_migrations.py --test` runs no tests; README promises 2 PASS results | S1-DBA-06 | Archie Deloya | Add `tests/*.sql` (BUG-010) | Open | |

Status values: Open, In progress, Resolved. The Scrum Master follows up on every Open item at the next check.
