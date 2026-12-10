# S4-SM-03 - Release checklist and demo script

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 4 of 4 (weeks 7-8 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-12-21 to Fri 2027-01-01  
**Task:** S4-SM-03 (proposed due sprint day 8)  
**Status:** Draft checklist - tick boxes only after each item is checked on `main`

> The checklist and script below are prepared in advance. Every box stays unticked until someone has actually checked it. Add an owner and the date checked.

## 1. Release checklist

### Setup and repository

- [ ] README setup steps work on a clean machine: clone, create `.env` from `.env.example`, install dependencies, run `python run_migrations.py --test`, start the app
- [ ] The database builds from an empty database using only the numbered migrations
- [ ] No passwords, keys or `.env` files are committed
- [ ] Loose SQL files in the repository root are moved into the migrations (or db) folder, and `run_migrations.py` still runs correctly
- [ ] `main` runs and matches what the team will demo
- [ ] All merged work comes from PRs with a task ID in the title

### Features

- [ ] User Management and sign-in: register (pending), approve, sign in and out, reset password, block and unblock, rights dialog, last-superadmin guard
- [ ] Main page follows role and rights, and the server rejects actions without the right
- [ ] Customer: list, create, edit, soft delete and restore
- [ ] Product: list, create, edit, soft delete and restore, price history
- [ ] Human Resources: departments, jobs, employees, job history, with salary and history visibility following the View Job History right
- [ ] Sales: sales list, New Sale header, line items with auto-filled unit price, payments, balances
- [ ] Reports (7): Product Master List, Active Employees, All Employees, Employee Job History, Top Customers, Top Products, Top Sales, each following its own right and able to print or save as PDF
- [ ] Audit log viewer works *(confirm it is in scope)*

### Quality

- [ ] Open bugs are reviewed: each is fixed, or listed in the project report as a known issue
- [ ] Permission tests were run for each module
- [ ] A regression pass was run after the last merge

### Project records

- [ ] Task Plan is up to date: status and PR link on every row
- [ ] `docs/scrum` is complete for every sprint
- [ ] Final peer evaluations are collected (S4-SM-04)
- [ ] Final review, retrospective and project report are done (S4-SM-05)

| Area | Owner | Date checked |
|---|---|---|
| Setup and repository | | |
| Features | | |
| Quality | | |
| Project records | | |

## 2. Demo script

Plan the demo as one story. Use test accounts that the team created for the demo (no passwords in the repo). Rehearse it once before the final demo and write down anything that fails.

| Step | What to show | Presenter | Expected result | Worked on rehearsal? |
|---|---|---|---|---|
| 1 | Register a new user; it starts as pending | | The user cannot sign in yet | |
| 2 | Superadmin approves the user and assigns rights | | The user can sign in; the main page matches the rights | |
| 3 | Show that a user without a right is blocked | | The menu and the server both refuse the action | |
| 4 | Create a customer and a product; add a price with an effective date | | Both are saved; price history shows the date | |
| 5 | Create a department, a job and an employee; add a job history entry | | The employee profile shows the timeline | |
| 6 | Create a New Sale with a customer and a salesperson | | The transaction number is assigned automatically | |
| 7 | Add line items | | The unit price fills in from price history as of the sales date | |
| 8 | Record a payment | | The payment is shown against the transaction | |
| 9 | Show the balance per transaction and per customer | | Balances match the sale and the payment | |
| 10 | Run each of the 7 reports and print or save one as PDF | | Rights are respected; PDF is produced | |
| 11 | Open the audit log | | Recent changes appear with the acting user | |

Change the order or the steps to match what was actually built.
