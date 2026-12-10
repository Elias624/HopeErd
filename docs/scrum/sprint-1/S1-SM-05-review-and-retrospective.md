# Sprint 1 - S1-SM-05: Sprint 1 review and retrospective report

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 1 of 4 (weeks 1-2 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-11-09 to Fri 2026-11-20  
**Task ID:** S1-SM-05  
**Due:** sprint day 10  
**Sprint goal:** Users can register, be approved, sign in, and be managed with per-action rights (User Management module).

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Statuses below were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 5. Sprint 1 review and retrospective report (S1-SM-05)

### Sprint review

- **Date:** Fri 2026-11-20 *(confirm)*   **Attendees:** whole team *(confirm)*
- **Sprint goal met?** **No.** The database for User Management is complete, but users cannot really register, be approved, sign in or be given rights because there is no backend.

**Task status by role at sprint end (2026-11-20)**

| Role | Planned | Merged / Done | In review | In progress | Not started |
|---|---|---|---|---|---|
| Developer | 8 | 0 | 0 | 5 | 3 |
| DB Admin | 6 | 6 | 0 | 0 | 0 |
| Tester | 6 | 0 | 0 | 1 | 5 |
| UI/UX Designer | 5 | 1 | 0 | 2 | 2 |
| Scrum Master | 5 | 0 | 0 | 5 | 0 |
| **Team total** | **30** | **7** | **0** | **13** | **10** |

Velocity: 7 of 30 tasks (23%). By 2026-12-10 the Tester line has caught up (6 of 6 merged), bringing Sprint 1 to 13 of 30, plus the 5 Scrum Master tasks once this PR is merged.

**What was demonstrated**

| Feature / screen | Task ID | Demoed by | Feedback |
|---|---|---|---|
| Landing, sign-in, register and reset screens (prototype) | S1-DEV-01 to 04 | Developers *(confirm)* | Looks like the design, but sign-in accepts any password and nothing is saved to the database |
| Dashboard with module tiles (prototype) | S1-DEV-08 | Developers *(confirm)* | Every role sees every tile; needs rights from the database |
| Migrations 001-006 run from one script | S1-DBA-01 to 06 | Archie Deloya | Works; all team members get the same database |
| Audit trail records the logged-in user | S1-DBA-06 | Archie Deloya | Works through `set_app_user()`; needs a backend to call it |

**Not finished (carried over)**

| Task ID | What is left | Reason | Decision |
|---|---|---|---|
| S1-DEV-01 to 08 | Backend, API, sessions, User Management, approval, rights dialog, server permission check | No backend chosen | Finish in Sprint 2 as top priority (blocks every module) |
| S1-TST-01 to 06 | Test plan and test cases | Waited for dev PRs | Finish in Sprint 2 (done: all merged by 2026-12-10) |
| S1-UIX-02 to 05 | Wireframes, mockups, usability review | Not uploaded | Link Figma work in Sprint 2 |
| S1-SM-01 | Branch protection | Needs repo owner in Settings | Finish in Sprint 2 |

### Retrospective

| Went well | Did not go well | Try next sprint |
|---|---|---|
| Database work was complete and well documented; one script builds the same DB for everyone | No backend, so the sprint goal could not be met | Decide the backend on day 1 of Sprint 2 and build S1-DEV-01 first |
| One-task-one-PR naming was followed by the DB Admin | Task Plan status drifted from reality | Update the Task Plan the same day a PR merges; SM checks it at every meeting |
| The front-end prototype matches the Figma design | PRs merged by their own author with no review | Turn on branch protection; one approval from someone else |
| | Design files and SQL tests never reached the repo | Every task leaves evidence in the repo (file, link or screenshot) |

**Action items**

| # | Action | Owner | Due | Status |
|---|---|---|---|---|
| 1 | Choose the backend and merge the scaffold (S1-DEV-01) | Rhian Burasca, Katrice Bughaw | Sprint 2, day 3 | Open |
| 2 | Turn on branch protection and add the `.github` templates | Resa Tulauan | Sprint 2, day 1 | In progress (templates in this PR) |
| 3 | Bring the Task Plan up to date and keep it updated per PR | All, checked by Resa Tulauan | Sprint 2, day 1 | Open |
| 4 | Link UI/UX Figma frames in task cards | UI/UX team | Sprint 2, day 3 | Open |
| 5 | Add the SQL test files for `--test` | Archie Deloya | Sprint 2, day 5 | Open |
