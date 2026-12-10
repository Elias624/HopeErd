# Sprint 2 - S2-SM-05: Sprint 2 review and retrospective report

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 2 of 4 (week 4 of 8, due sprint day 10)  
**Sprint dates:** Mon 2026-11-23 to Fri 2026-12-04  
**Sprint goal:** Customer and Product modules work end to end, including soft delete and price history.  
**Task ID:** S2-SM-05  
**Due:** sprint day 10

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet.
> Statuses were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 5. Sprint 2 review and retrospective report (S2-SM-05)

Held on sprint day 10. Update the numbers below from the Task Plan before the meeting (the table below is the status at the time this file was generated).

### Sprint review

- **Date:** Fri 2026-12-04 *(confirm)*   **Attendees:** whole team *(confirm)*
- **Sprint goal met?** **No.** Customer and Product screens exist as a browser prototype with search and price history, but they do not save to the database, delete is permanent, and rights are not checked.

**Task status by role at sprint end (2026-12-04)**

| Role | Planned | Merged / Done | In review | In progress | Not started |
|---|---|---|---|---|---|
| Developer | 8 | 0 | 0 | 6 | 2 |
| DB Admin | 6 | 6 | 0 | 0 | 0 |
| Tester | 6 | 0 | 0 | 6 | 0 |
| UI/UX Designer | 5 | 0 | 0 | 0 | 5 |
| Scrum Master | 5 | 0 | 0 | 5 | 0 |
| **Team total** | **30** | **6** | **0** | **17** | **7** |

Velocity: 6 of 30 (20%). By 2026-12-10 the six Tester PRs (#86–#91) have merged, bringing Sprint 2 to 12 of 30, plus the 5 Scrum Master tasks once this PR is merged.

**What was demonstrated**

| Feature / screen | Task ID | Demoed by | Feedback |
|---|---|---|---|
| Customer list with search, filters, add and edit (prototype) | S2-DEV-01, 02 | Developers *(confirm)* | Works in the browser only; payTerms values do not match the DB (BUG-013) |
| Product list, details, price history and current price (prototype) | S2-DEV-04, 05, 07, 08 | Developers *(confirm)* | Good price trend view; no delete for a price (BUG-014); User role still sees Add (BUG-015) |
| Active views, price-as-of query, constraints, delete checks, demo data, index tuning | S2-DBA-01 to 06 | Archie Deloya | Complete, but the files must move into `migrations/` |
| Customer, product, soft delete and permission test cases with evidence | S2-TST-01 to 06 | Cassandra Garbosa | Thorough; found BUG-011 to BUG-016 |

**Not finished (carried over)**

| Task ID | What is left | Reason | Decision (finish / drop / move) |
|---|---|---|---|
| S1-DEV-01 to 08 | Backend, sessions, User Management, rights | Still no backend | Finish in Sprint 3, top priority |
| S2-DEV-01 to 08 | Connect screens to DB, soft delete and restore, rights checks | Blocked by backend | Finish the Must items in Sprint 3 (see S3-SM-02) |
| S2-UIX-01 to 05 | Wireframes, mockups, states, usability review | Not uploaded | Link existing Figma frames; drop separate wireframe PRs if the Figma file already covers them |
| S2-TST-01 to 06 | (merged 2026-12-10) | Waited for dev work | Done after the sprint |

### Retrospective

| Went well | Did not go well | Try next sprint |
|---|---|---|
| DB Admin delivered all 6 tasks inside the sprint | Second sprint with no backend, so no module works end to end | Freeze new front-end pages until the API scaffold is merged |
| Tester produced detailed test cases with screenshots and found 6 real defects | Sprint 1 retro actions were not done (0 of 5) | Review retro actions at every stand-up, not only on day 3 |
| Price history screen is a strong prototype | Work merged in large batches at the end (Tester 12-10, many direct uploads) | Small PRs merged as soon as each task is ready |
| | SQL added outside `migrations/` | Add "SQL is in migrations/" to the PR checklist (done in the template) |

**Action items**

| # | Action | Owner | Due | Status |
|---|---|---|---|---|
| 1 | Merge the backend scaffold with login against `app_user` | Rhian Burasca, Katrice Bughaw | Sprint 3, day 3 | Open |
| 2 | Move S2 and S3 SQL files into `migrations/007+` and add SQL tests | Archie Deloya | Sprint 3, day 3 | Open |
| 3 | Turn on branch protection | Resa Tulauan | Sprint 3, day 1 | Open |
| 4 | Update the Task Plan to match this report | Resa Tulauan | Sprint 3, day 1 | Open |
| 5 | Fix BUG-011 (soft delete) and BUG-013 (form values) once the API exists | Developers | Sprint 3, day 7 | Open |
