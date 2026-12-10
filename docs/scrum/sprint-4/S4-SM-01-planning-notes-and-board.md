# S4-SM-01 - Sprint 4 planning notes and board

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 4 of 4 (weeks 7-8 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-12-21 to Fri 2027-01-01  
**Task:** S4-SM-01 (proposed due sprint day 1)  
**Status:** Draft - finish at the planning meeting

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet, read on **2026-12-11**. Lines marked *(confirm)* need the team to confirm them. Sections marked *(fill in at the meeting)* are left blank on purpose: write only what the team actually decides.

## Sprint goal *(proposed - team to confirm)*

Users can record sales with line items and payments, see balances, and run the seven reports with per-report rights and Print / Save as PDF.

## Planning meeting

- **Date:** Mon 2026-12-21 *(confirm; see the holiday note below)*
- **Attendees:** Resa Tulauan, Rhian Burasca, Katrice Bughaw, Archie Deloya, Cassandra Garbosa *(confirm)*
- **Capacity notes:** ____ *(fill in at the meeting: absences, exams, travel)*

## Sprint calendar and holidays

| Sprint day | Date | Note |
|---|---|---|
| 1 | Mon 2026-12-21 | Planning meeting |
| 5 | Fri 2026-12-25 | Christmas Day; the usual day for the mid-sprint check |
| 8 | Wed 2026-12-30 | Rizal Day |
| 10 | Fri 2027-01-01 | New Year's Day; the usual day for the review and retrospective |

These are regular holidays in the Philippines. If the team follows that calendar, three of the ten sprint days, including both meeting days, are holidays. At planning, agree new dates for the mid-sprint check and the review (for example day 4 or 6, and day 9), or ask the instructor whether the deadline moves *(confirm)*.

## Scope

**In the Task Plan today:** 6 tasks, one PR each, all Developer (Rhian Burasca, Katrice Bughaw).

**Not in the Task Plan today** *(confirm with the team)*:

- No DB Admin, Tester or UI/UX Designer tasks for Sprint 4. Sales and report testing, any migrations for sales and payments, and screen designs are currently unplanned.
- No Scrum Master rows. The files in `docs/scrum/sprint-4/` use IDs S4-SM-01 to 05, so add matching rows to the Task Plan and note it in the Change Log (proposed rows are below).
- The module map puts the audit log viewer in Sprint 4, but there is no S4 row for it.

## Sprint 4 board

| Task ID | Role | Owner | Task (one PR) | Due (day) | Status | PR | Note |
|---|---|---|---|---|---|---|---|
| S4-DEV-01 | Developer | Rhian Burasca, Katrice Bughaw | Sales list with search and New Sale header (auto-numbered transaction, customer and salesperson drop-downs) | 3 | Not started | - | |
| S4-DEV-02 | Developer | Rhian Burasca, Katrice Bughaw | Sale details: add, edit and delete line items (product, quantity); auto-fill unit price from price history as of sales date | 5 | Not started | - | |
| S4-DEV-03 | Developer | Rhian Burasca, Katrice Bughaw | Record payment against a transaction | 6 | Not started | - | |
| S4-DEV-04 | Developer | Rhian Burasca, Katrice Bughaw | Reports module, part 1: Product Master List, Active Employees, All Employees, Employee Job History (per-report rights, Print / Save as PDF) | 6 | Not started | - | |
| S4-DEV-05 | Developer | Rhian Burasca, Katrice Bughaw | Reports module, part 2: Top Customers, Top Products, Top Sales (date range, Top N, per-report rights, Print / Save as PDF) | 7 | Not started | - | |
| S4-DEV-06 | Developer | Rhian Burasca, Katrice Bughaw | Balance view per transaction and customer | 7 | Not started | - | |

**Proposed Scrum Master rows to add to the Task Plan** *(confirm)*

| Task ID | Week | Task | Proposed due (day) |
|---|---|---|---|
| S4-SM-01 | 7 | Sprint 4 planning notes and board | 1 |
| S4-SM-02 | 7 | Mid-sprint check and impediment log | 5 (see holiday note) |
| S4-SM-03 | 8 | Release checklist and demo script | 8 (see holiday note) |
| S4-SM-04 | 8 | Final peer evaluations | 9 |
| S4-SM-05 | 8 | Final review, retrospective and project report | 10 (see holiday note) |

## Dependencies to watch

- Every Sprint 4 task needs the sign-in, sessions and rights work from Sprint 1 (S1-DEV-01 to 08).
- The sales header needs the customer list (Sprint 2: S2-DEV-01, 02) and a salesperson drop-down, which depends on employees (Sprint 3: S3-DEV-03, 04).
- Line items need products and price history (Sprint 2: S2-DEV-04 to 07). The query "current price as of a given date" (S2-DBA-02) is already merged (PR #57) and can be reused for S4-DEV-02.
- Employee reports in S4-DEV-04 need the employee and job history work (Sprint 3: S3-DEV-03 to 07).
- S4-DEV-06 (balances) needs S4-DEV-03 (payments) to be merged first.

## Known risks before the sprint *(re-check at planning)*

1. As of 2026-12-10, the Sprint 1 pack records the backend, sign-in and rights work (S1-DEV-01 to 08) as unmerged. Everything in Sprint 4 sits on top of it.
2. The Task Plan shows Sprint 2 and Sprint 3 Developer tasks as Not started on 2026-12-11. It may be out of date, so update it before planning.
3. Six Developer tasks fall in two weeks, with three holidays inside the sprint.
4. Sprint 4 has no planned Tester, DB Admin or UI/UX work.
5. The audit log viewer has no task row.

## Proposed user stories and acceptance criteria *(team to confirm at planning)*

**S4-DEV-01** - As a sales user, I want a sales list and a New Sale header, so I can find sales and start a new one.

- [ ] The sales list can be searched
- [ ] New Sale creates a header with an auto-numbered transaction
- [ ] Customer and salesperson are chosen from drop-downs

**S4-DEV-02** - As a sales user, I want to add line items to a sale, so each sale records what was sold.

- [ ] Line items (product, quantity) can be added, edited and deleted
- [ ] The unit price fills in automatically from the price history as of the sales date

**S4-DEV-03** - As a sales user, I want to record a payment against a transaction, so payments are tracked.

- [ ] A payment can be recorded against a chosen transaction
- [ ] The payment is shown with that transaction

**S4-DEV-04** - As a user with report rights, I want the first four reports, so I can review products and employees.

- [ ] Product Master List, Active Employees, All Employees and Employee Job History are available
- [ ] Each report follows its own right
- [ ] Each report can be printed or saved as PDF

**S4-DEV-05** - As a user with report rights, I want the sales ranking reports, so I can see the top customers, products and sales.

- [ ] Top Customers, Top Products and Top Sales are available
- [ ] Each has a date range and a Top N setting
- [ ] Each follows its own right and can be printed or saved as PDF

**S4-DEV-06** - As a sales user, I want to see balances, so I know what is still unpaid.

- [ ] A balance is shown per transaction
- [ ] A balance is shown per customer

## Decisions made in planning *(fill in at the meeting)*

| # | Decision | Owner | Date |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
