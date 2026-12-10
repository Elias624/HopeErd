# Sprint 3 - S3-SM-03: Mid-sprint check and impediment log

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 3 of 4 (week 5 of 8, due sprint day 5)  
**Sprint dates:** Mon 2026-12-07 to Fri 2026-12-18  
**Sprint goal:** Human Resources module works: departments, jobs, employees, job history and a profile timeline.  
**Task ID:** S3-SM-03  
**Due:** sprint day 5

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet.
> Statuses were checked against the repository on **2026-12-11** (sprint day 5) using the commit history and merged PRs. Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 3. Mid-sprint check and impediment log (S3-SM-03)

Held on sprint day 5. Compare each task due by day 5 with its real status.

### Tasks due by day 5

| Task ID | Role | Task | Due (day) | Status in plan | Status on day 5 |
|---|---|---|---|---|---|
| S3-DEV-01 | Developer | Department list and CRUD | 2 | Not started | Prototype page only, no API; delete is permanent (BUG-018) |
| S3-DEV-02 | Developer | Job list and CRUD | 3 | Not started | Prototype page only, no API; delete is permanent (BUG-018) |
| S3-DEV-03 | Developer | Employee list with search and filter | 4 | Not started | Prototype list and search, no API |
| S3-DEV-04 | Developer | Employee create and edit form | 5 | Not started | Prototype form, no API; duplicate code/email error (BUG-020) |
| S3-DBA-01 | DB Admin | Views/queries: employee current job and department | 2 | Merged | Merged 12-08 ([#74](https://github.com/theresatulauan0401-netizen/HopeErd/pull/74)) |
| S3-DBA-02 | DB Admin | Job history validation (no duplicate effective dates) | 4 | Merged | Merged 12-08 ([#75](https://github.com/theresatulauan0401-netizen/HopeErd/pull/75)) |
| S3-DBA-03 | DB Admin | Link app_user.empno to employee | 5 | Merged | Merged 12-08 ([#76](https://github.com/theresatulauan0401-netizen/HopeErd/pull/76)) |
| S3-TST-01 | Tester | Test cases: department and job | 3 | Merged | Merged 12-10 ([#92](https://github.com/theresatulauan0401-netizen/HopeErd/pull/92)) |
| S3-TST-02 | Tester | Test cases: employee | 5 | Merged | Merged 12-10 ([#125](https://github.com/theresatulauan0401-netizen/HopeErd/pull/125)) |
| S3-UIX-01 | UI/UX Designer | Wireframes: department and job screens | 2 | Not started | Not started |
| S3-UIX-02 | UI/UX Designer | Wireframes: employee and profile screens | 3 | Not started | Not started |
| S3-UIX-03 | UI/UX Designer | Job timeline component design | 4 | Not started | Not started |
| S3-UIX-04 | UI/UX Designer | Hi-fi mockups and handoff notes | 5 | Not started | Not started |
| S3-SM-01 | Scrum Master | Sprint 3 planning notes and board | 1 | Not started | Merged (S3-SM-01 PR) |
| S3-SM-02 | Scrum Master | Re-prioritize any Sprint 2 carryover | 3 | Not started | Merged (S3-SM-02 PR) |
| S3-SM-03 | Scrum Master | Mid-sprint check and impediment log | 5 | Not started | This check |

### Mid-sprint check notes

- **Date:** Fri 2026-12-11 *(confirm)*   **Attendees:** whole team *(confirm)*
- **On track / behind / ahead?** Split. DB Admin and Tester are **ahead**: all 6 DBA tasks merged on day 2 and all 6 Tester tasks merged on day 4. Developer and UI/UX are **behind**: 0 of 13 merged, and the HR screens are browser prototypes with no API.
- **Progress:** 8 of the 16 tasks due by day 5 are merged (DBA 3, Tester 2, SM 3). Across the whole sprint, 15 of 30 are merged.
- **Tasks at risk of missing their due day:** S3-DEV-05 (soft delete and separation date, day 6), S3-DEV-06 (job history, day 7), S3-DEV-08 (salary visibility right, day 9), all S3-UIX tasks.
- **Scope changes agreed:** none yet. Proposal: if the API scaffold is not merged by day 7, Sprint 3 Developer work is reported as prototype-only and the backend becomes the single Developer goal for Sprint 4 week 7. *(confirm)*
- **Decisions:** Tester re-runs the Sprint 3 test cases once the API exists; DB Admin keeps helping with Sprint 4 SQL (already started).

### Impediment log

| # | Date raised | Impediment | Affects (Task ID) | Owner | Action | Status | Resolved on |
|---|---|---|---|---|---|---|---|
| 1 | 2026-11-13 | No backend (carried from Sprint 1): HR, Customer and Product screens can only be prototypes | S1-DEV, S2-DEV, S3-DEV | Rhian Burasca | Merge the API scaffold and login first | Open | |
| 2 | 2026-12-11 | Salary is visible to users without the View Job History right (BUG-017) | S3-DEV-08 | Developers | Hide salary unless the right is granted | Open | |
| 3 | 2026-12-11 | Department, job and employee delete is permanent (BUG-018); same as BUG-011 in Sprint 2 | S3-DEV-01, 02, 05 | Developers | Use soft delete and the S3-DBA-04 checks | Open | |
| 4 | 2026-12-11 | Sprint 2 bugs BUG-011, 012, 013, 015 still reproduce in the Sprint 3 regression | S2-DEV-03, 06, 08 | Developers | Fix with the API work; Tester re-verifies | Open | |
| 5 | 2026-12-11 | Bug reports describe API endpoints and PostgreSQL errors, but the repo has no server code | S3-TST-01 to 06 | Cassandra Garbosa, Rhian Burasca | Confirm which build was tested; note the build or commit in each report | Open | |
| 6 | 2026-12-11 | Job history tests (S3-TST-03) were merged in PR #128 titled S3-TST-04, so the sheet links can be confused | S3-TST-03, 04 | Cassandra Garbosa | Rename PR #128 to S3-TST-03 | Open | |
| 7 | 2026-12-11 | SQL moved to `db/sprint-2` to `db/sprint-4`, but `run_migrations.py` only applies `migrations/` | S2-DBA, S3-DBA | Archie Deloya | Turn the schema changes into migrations 007+ or document the manual step in the README | Open | |
| 8 | 2026-11-13 | No UI/UX files in the repo for three sprints | S1-UIX to S3-UIX | Katrice Bughaw | Add Figma links or exported screens to the task cards | Open | |

Status values: Open, In progress, Resolved. The Scrum Master follows up on every Open item at the next check.
