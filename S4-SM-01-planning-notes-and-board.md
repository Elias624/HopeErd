# Sprint 4 - S4-SM-01: Sprint 4 planning notes and board

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 4 of 4 (week 7 of 8, due sprint day 1)  
**Sprint dates:** ____ to ____  
**Sprint goal:** Sales, payments, balances, all seven reports and the audit viewer work; the system is released and demoed.  
**Task ID:** S4-SM-01  
**Due:** sprint day 1

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Update the status tables in this file before each meeting.

## 1. Sprint 4 planning notes and board (S4-SM-01)

### Planning meeting

- **Date / time:** ____  
- **Attendees:** Resa Tulauan, Rhian Burasca, Katrice Bughaw, Archie Deloya, Cassandra Garbosa  
- **Capacity notes (absences, exams, other deadlines):** ____

### Sprint goal

Sales, payments, balances, all seven reports and the audit viewer work; the system is released and demoed.

### Scope

30 tasks, one PR each: Developer 8, DB Admin 6, Tester 6, UI/UX Designer 5, Scrum Master 5.

### Dependencies to watch

- Line items auto-fill price from Sprint 2 price history, so that module must be stable before S4-DEV-02 (day 5).
- Report queries (S4-DBA-03, day 5) must be ready before report PRs S4-DEV-04 (day 6) and S4-DEV-05 (day 7).
- The audit log query (S4-DBA-04, day 6) must be ready before the viewer (S4-DEV-08, day 9).
- The release checklist and demo script are due day 8; testing sign-off and the final DB review are day 9, leaving little slack.

### Sprint 4 board

| Task ID | Role | Owner | Task (one PR) | Due (day) | Status | PR |
|---|---|---|---|---|---|---|
| S4-DEV-01 | Developer | Rhian Burasca, Katrice Bughaw | Sales list with search and New Sale header (auto-numbered transaction, customer and salesperson drop-downs) | 3 | Not started | - |
| S4-DEV-02 | Developer | Rhian Burasca, Katrice Bughaw | Sale details: add, edit and delete line items (product, quantity); auto-fill unit price from price history as of sales date | 5 | Not started | - |
| S4-DEV-03 | Developer | Rhian Burasca, Katrice Bughaw | Record payment against a transaction | 6 | Not started | - |
| S4-DEV-04 | Developer | Rhian Burasca, Katrice Bughaw | Reports module, part 1: Product Master List, Active Employees, All Employees, Employee Job History (per-report rights, Print / Save as PDF) | 6 | Not started | - |
| S4-DEV-05 | Developer | Rhian Burasca, Katrice Bughaw | Reports module, part 2: Top Customers, Top Products, Top Sales (date range, Top N, per-report rights, Print / Save as PDF) | 7 | Not started | - |
| S4-DEV-06 | Developer | Rhian Burasca, Katrice Bughaw | Balance view per transaction and customer | 7 | Not started | - |
| S4-DEV-07 | Developer | Rhian Burasca, Katrice Bughaw | Sales soft delete and restore with status and stamp; Sale and Sale Detail rights enforced | 8 | Not started | - |
| S4-DEV-08 | Developer | Rhian Burasca, Katrice Bughaw | Audit log viewer for superadmin | 9 | Not started | - |
| S4-DBA-01 | DB Admin | Archie Deloya | Query: sales totals and line amounts | 2 | Not started | - |
| S4-DBA-02 | DB Admin | Archie Deloya | Payment balance view | 4 | Not started | - |
| S4-DBA-03 | DB Admin | Archie Deloya | Report queries: master list, active/all employees, employee job history, Top Customers/Products/Sales (date range, Top N) | 5 | Not started | - |
| S4-DBA-04 | DB Admin | Archie Deloya | Audit log query with filters | 6 | Not started | - |
| S4-DBA-05 | DB Admin | Archie Deloya | Verify delete rules for sales with details or payments | 7 | Not started | - |
| S4-DBA-06 | DB Admin | Archie Deloya | Final DB review: rebuild from migrations, backup, docs | 9 | Not started | - |
| S4-TST-01 | Tester | Cassandra Garbosa | Test cases: sales transaction and price-as-of-date | 5 | Not started | - |
| S4-TST-02 | Tester | Cassandra Garbosa | Payment and balance tests | 7 | Not started | - |
| S4-TST-03 | Tester | Cassandra Garbosa | Report tests: all seven reports (date range, Top N, per-report rights, Print / Save as PDF) | 8 | Not started | - |
| S4-TST-04 | Tester | Cassandra Garbosa | End-to-end test: register, approve, assign rights, login, sell, pay, run reports | 8 | Not started | - |
| S4-TST-05 | Tester | Cassandra Garbosa | Full regression across all modules | 9 | Not started | - |
| S4-TST-06 | Tester | Cassandra Garbosa | Final test sign-off report | 9 | Not started | - |
| S4-UIX-01 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Wireframes: sales entry and line items | 2 | Not started | - |
| S4-UIX-02 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Wireframes: payment and balance screens | 3 | Not started | - |
| S4-UIX-03 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Report screens (7 reports, filters, Print / Save as PDF) and audit-viewer design | 4 | Not started | - |
| S4-UIX-04 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Hi-fi mockups and handoff notes | 5 | Not started | - |
| S4-UIX-05 | UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Final UI consistency and usability pass | 9 | Not started | - |
| S4-SM-01 | Scrum Master | Resa Tulauan | Sprint 4 planning notes and board | 1 | Not started | - |
| S4-SM-02 | Scrum Master | Resa Tulauan | Mid-sprint check and impediment log | 5 | Not started | - |
| S4-SM-03 | Scrum Master | Resa Tulauan | Release checklist and demo script | 8 | Not started | - |
| S4-SM-04 | Scrum Master | Resa Tulauan | Collect final peer evaluations | 9 | Not started | - |
| S4-SM-05 | Scrum Master | Resa Tulauan | Final review, retrospective and project report | 10 | Not started | - |

### User stories and acceptance criteria (Developer tasks)

**S4-DEV-01** - As a sales user, I want a sales list and a New Sale form, so I can start a transaction.

- [ ] Sales list supports search
- [ ] New Sale creates an auto-numbered transaction
- [ ] Customer and salesperson are chosen from drop-downs

**S4-DEV-02** - As a sales user, I want to add line items, so the transaction shows what was sold.

- [ ] Add, edit and delete line items (product, quantity)
- [ ] Unit price auto-fills from price history as of the sales date

**S4-DEV-03** - As a sales user, I want to record a payment against a transaction.

- [ ] A payment can be saved against a transaction
- [ ] The payment appears on that transaction

**S4-DEV-04** - As a manager, I want the master and employee reports, so I can review products and staff.

- [ ] Product Master List, Active Employees, All Employees and Employee Job History run
- [ ] Each report is shown only to users with its right
- [ ] Print / Save as PDF works

**S4-DEV-05** - As a manager, I want the Top reports, so I can see best customers, products and sales.

- [ ] Top Customers, Top Products and Top Sales accept a date range and Top N
- [ ] Each report follows its per-report right
- [ ] Print / Save as PDF works

**S4-DEV-06** - As a sales user, I want to see balances per transaction and per customer.

- [ ] Balance is shown per transaction and per customer
- [ ] Balance changes after a payment is recorded

**S4-DEV-07** - As a sales user, I want to delete and restore sales safely.

- [ ] Deleted sales carry a status and stamp and can be restored
- [ ] Sale and Sale Detail rights are enforced on the server

**S4-DEV-08** - As a superadmin, I want an audit log viewer, so I can see who changed what.

- [ ] Superadmin can open the viewer; other roles cannot
- [ ] The log can be filtered

### Decisions made in planning

| # | Decision | Owner | Date |
|---|---|---|---|
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |
