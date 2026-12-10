# S2-SM-01 – Sprint 2 planning notes and board

| Field | Value |
|---|---|
| Task ID | S2-SM-01 |
| Sprint / week | 2 / 3 |
| Role / owner | Scrum Master – Resa Tulauan |
| Due | Sprint day 1 |
| Source of figures | Sprint Task Plan sheet (Sprint 2 rows) |

Role legend for task IDs: DEV = Rhian Burasca, DBA = Archie Deloya, TST = Cassandra Garbosa, UIX = Katrice Bughaw, SM = Resa Tulauan.

## 1. Sprint goal

Deliver the Customer and Product modules, including price history, with per-action rights, soft delete and restore, backed by active views, validation and tests.

## 2. Scope

30 planned tasks, plus 17 carryover tasks from Sprint 1 (12 of them need review or merge only; see S1-SM-05).

## 3. Planning notes

- **Capacity:** one developer has 8 new tasks while 8 Sprint 1 dev tasks still await review. The team should agree on day 1 what is realistic.
- **Dependencies:** S2-DBA-01 (active views, day 2) is needed by S2-DEV-01 (day 2). S2-DEV-07 (price history) depends on S2-DBA-02, which is already merged. Wireframes (S2-UIX-01 and 02, days 2 and 3) should reach the developer before S2-DEV-02 and S2-DEV-05.
- **Testing:** all six Sprint 2 test PRs are In review, but there is nothing built to run them against until the dev tasks merge.
- **Definition of Done:** PR opened, reviewed and merged; sheet status and PR link updated.

## 4. Sprint 2 board (30 tasks)

| ID | Task | Due day | Status at planning |
|---|---|---|---|
| S2-SM-01 | Sprint 2 planning notes and board | 1 | In progress (this PR) |
| S2-DEV-01 | Customer list with search and filter | 2 | Not started |
| S2-DBA-01 | Customer and product active views, indexes | 2 | Not started |
| S2-UIX-01 | Wireframes: customer screens | 2 | Not started |
| S2-DEV-02 | Customer create and edit form | 3 | Not started |
| S2-TST-01 | Test cases: customer module | 3 | In review (PR #86) |
| S2-UIX-02 | Wireframes: product and price history screens | 3 | Not started |
| S2-SM-02 | Follow up Sprint 1 retro actions | 3 | Not started |
| S2-DEV-03 | Customer soft delete and restore | 4 | Not started |
| S2-DBA-02 | Query: current price as of a given date | 4 | Merged (PR #57) |
| S2-DEV-04 | Product list with search and filter | 5 | Not started |
| S2-DBA-03 | Validation constraints (payTerms, unit) | 5 | Not started |
| S2-TST-02 | Test cases: product and price history | 5 | In review (PR #87) |
| S2-UIX-03 | Hi-fi mockups and handoff notes | 5 | Not started |
| S2-SM-03 | Mid-sprint check and impediment log | 5 | Not started |
| S2-DEV-05 | Product create and edit form | 6 | Not started |
| S2-DBA-04 | Verify child-record delete checks for customer and product | 6 | Not started |
| S2-DEV-06 | Product soft delete and restore | 7 | Not started |
| S2-DBA-05 | Demo data for customer, product, price history | 7 | Not started |
| S2-TST-03 | Soft delete/restore tests, incl. delete blocked by active children | 7 | In review (PR #88) |
| S2-UIX-04 | Empty, error and confirm-delete states | 7 | Not started |
| S2-DEV-07 | Price history: add, edit and delete with effective date | 8 | Not started |
| S2-TST-04 | Per-right permission tests for customer and product | 8 | In review (PR #89) |
| S2-SM-04 | Update velocity and burndown | 8 | Not started |
| S2-DEV-08 | Current-price display; per-action rights checks | 9 | Not started |
| S2-DBA-06 | Search performance check and index tuning | 9 | Not started |
| S2-TST-05 | Regression test of Sprint 1 | 9 | In review (PR #90) |
| S2-TST-06 | Bug reports and fix verification | 9 | In review (PR #91) |
| S2-UIX-05 | Usability review of built screens | 9 | Not started |
| S2-SM-05 | Sprint 2 review and retrospective report | 10 | Not started |

**Snapshot at planning:** 1 complete, 6 In review, 23 not started or just starting.
