# Sprint 2 - S2-SM-03: Mid-sprint check and impediment log

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 2 of 4 (week 3 of 8, due sprint day 5)  
**Sprint dates:** Mon 2026-11-23 to Fri 2026-12-04  
**Sprint goal:** Customer and Product modules work end to end, including soft delete and price history.  
**Task ID:** S2-SM-03  
**Due:** sprint day 5

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet.
> Statuses were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 3. Mid-sprint check and impediment log (S2-SM-03)

Held on sprint day 5. Compare each task due by day 5 with its real status.

### Tasks due by day 5

| Task ID | Role | Task | Due (day) | Status in plan | Status on day 5 |
|---|---|---|---|---|---|
| S2-DEV-01 | Developer | Customer list with search and filter (permission-checked) | 2 | Not started | UI list and search work (prototype); not permission-checked, no DB |
| S2-DEV-02 | Developer | Customer create and edit form | 3 | Not started | UI form works (prototype); payTerms values wrong (BUG-013) |
| S2-DEV-03 | Developer | Customer soft delete and restore | 4 | Not started | Not done: delete is permanent |
| S2-DEV-04 | Developer | Product list with search and filter | 5 | Not started | UI list and search work (prototype) |
| S2-DBA-01 | DB Admin | Customer and product active views, indexes | 2 | Not started | Not merged (merged day 6) |
| S2-DBA-02 | DB Admin | Query: current price as of a given date | 4 | Not started | Not merged (merged day 7) |
| S2-DBA-03 | DB Admin | Validation constraints (payTerms, unit) | 5 | Not started | Not merged (merged day 7) |
| S2-TST-01 | Tester | Test cases: customer module | 3 | Not started | Not merged (merged 12-10) |
| S2-TST-02 | Tester | Test cases: product and price history | 5 | Not started | Not merged (merged 12-10) |
| S2-UIX-01 | UI/UX Designer | Wireframes: customer screens | 2 | Not started | Not started |
| S2-UIX-02 | UI/UX Designer | Wireframes: product and price history screens | 3 | Not started | Not started |
| S2-UIX-03 | UI/UX Designer | Hi-fi mockups and handoff notes | 5 | Not started | Not started |
| S2-SM-01 | Scrum Master | Sprint 2 planning notes and board | 1 | Not started | Template only |
| S2-SM-02 | Scrum Master | Follow up Sprint 1 retro actions | 3 | Not started | Checked; 0 of 5 actions done |
| S2-SM-03 | Scrum Master | Mid-sprint check and impediment log | 5 | Not started | This check |

### Mid-sprint check notes

- **Date:** Fri 2026-11-27 *(confirm)*   **Attendees:** whole team *(confirm)*
- **On track / behind / ahead?** Behind. 0 of 15 tasks due by day 5 were merged. The UI prototype covers parts of the customer and product screens, but nothing is connected to the database.
- **Tasks at risk of missing their due day:** S2-DEV-03 and S2-DEV-06 (soft delete needs the database), S2-DEV-07 and S2-DEV-08 (need the price query and rights from the server), all S2-UIX tasks.
- **Scope changes agreed:** none; the backend stays the top priority for developers.
- **Decisions:** DBA merges the Sprint 2 SQL early in week 4; Tester writes test cases against the prototype now and re-runs them once the backend exists.

### Impediment log

| # | Date raised | Impediment | Affects (Task ID) | Owner | Action | Status | Resolved on |
|---|---|---|---|---|---|---|---|
| 1 | 2026-11-13 | No backend (carried from Sprint 1); Customer and Product can only be prototypes | S1-DEV-01 to 08, S2-DEV-01 to 08 | Rhian Burasca, Katrice Bughaw | Build the API scaffold first | Open | |
| 2 | 2026-11-13 | Task Plan status out of date | All | Resa Tulauan | Check the sheet at every meeting; members update their own rows | Open | |
| 3 | 2026-11-13 | No UI/UX files in the repo | S2-UIX-01 to 05 | UI/UX team | Add Figma links to task cards | Open | |
| 4 | 2026-11-27 | Sprint 2 SQL files are being added in the repo root, not `migrations/`, so `run_migrations.py` will not apply them | S2-DBA-01 to 06 | Archie Deloya | Move them into numbered migrations (007+) | Open | |
| 5 | 2026-11-27 | Prototype forms use values the database rejects (payTerms, unit, field lengths) | S2-DEV-02, S2-DEV-05, S2-DBA-03 | Developers, Archie Deloya | Use the DB constraint values in the forms (BUG-013) | Open | |
| 6 | 2026-11-27 | Branch protection still off; PRs merged by their own author | All | Resa Tulauan | Turn on the rule in Settings | Open | |

Status values: Open, In progress, Resolved. The Scrum Master follows up on every Open item at the next check.
