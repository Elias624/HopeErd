# Sprint 4 - S4-SM-03: Release checklist and demo script

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 4 of 4 (week 8 of 8, due sprint day 8)  
**Sprint dates:** ____ to ____  
**Sprint goal:** Sales, payments, balances, all seven reports and the audit viewer work; the system is released and demoed.  
**Task ID:** S4-SM-03  
**Due:** sprint day 8

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Update the status tables in this file before each meeting.

## 3. Release checklist and demo script (S4-SM-03)

### Release checklist

- [ ] All Sprint 1-4 PRs are Merged or the missing ones are listed under Known issues
- [ ] `main` builds and runs from the README steps on a clean machine (checked by someone who did not write the README)
- [ ] Database rebuilds from migrations on a clean database, and a backup/restore has been tried (S4-DBA-06)
- [ ] No passwords, tokens or secrets in the repo or its history; first password set only through the one-time link
- [ ] Per-action rights verified: menu, buttons and server all agree (S1-TST-04, S4-TST-05)
- [ ] All seven reports run with date range, Top N, per-report rights and Print / Save as PDF (S4-TST-03)
- [ ] End-to-end test passed: register, approve, assign rights, login, sell, pay, run reports (S4-TST-04)
- [ ] Full regression passed and the final test sign-off report is filed (S4-TST-05, S4-TST-06)
- [ ] Audit log viewer works for superadmin only
- [ ] Final UI consistency pass done (S4-UIX-05)
- [ ] README, setup and database docs are up to date
- [ ] Known issues listed in the release notes
- [ ] Release tagged (for example `v1.0.0`) and release notes published on GitHub
- [ ] Demo rehearsed once end to end, with demo accounts and demo data ready

### Demo script (target: about 15 minutes)

Presenters are suggestions; change them to fit the team. Prepare these accounts first: one superadmin, one admin, one ordinary user, one blocked user. Keep a screen recording as a backup in case the live demo fails.

| Step | What to show | What the audience should see | Presenter (proposed) |
|---|---|---|---|
| 1 | Register a new user | New account is created with status pending; it cannot log in yet | Rhian Burasca |
| 2 | Superadmin approves the user and sets up the first-login password link | User appears as approved; one-time set-password link works | Katrice Bughaw |
| 3 | Assign rights in the Rights dialog (module checkbox, All/None) | Rights saved; change appears in the audit log | Katrice Bughaw |
| 4 | Log in as that user | Sidebar and tiles show only what the rights allow | Rhian Burasca |
| 5 | Customer and Product: add, edit, soft delete, restore; add a price with an effective date | Current price updates; delete blocked when active children exist | Archie Deloya |
| 6 | Human Resources: employee profile with job timeline; show salary hidden without the View Job History right | Timeline in date order; salary hidden then visible after the right is granted | Archie Deloya |
| 7 | Sales: New Sale, add line items | Transaction is auto-numbered; unit price fills from price history as of the sales date | Rhian Burasca |
| 8 | Record a payment; open the balance view | Balance per transaction and per customer is correct | Rhian Burasca |
| 9 | Run the seven reports (date range, Top N), then Print / Save as PDF | All reports run; PDF output is readable | Katrice Bughaw |
| 10 | Superadmin opens the audit log viewer and filters it | Rights changes and edits from the demo are visible | Cassandra Garbosa |
| 11 | Safety checks: block a user; try to remove the last superadmin | Blocked user cannot sign in; last-superadmin removal is refused | Cassandra Garbosa |
| 12 | Close: what we built, what we learned |  | Resa Tulauan |
