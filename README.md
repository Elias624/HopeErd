# Hope, Inc. ERP

Hope, Inc. ERP is a web-based Enterprise Resource Planning system built for Hope, Inc., a company that sells computer products such as hard drives, keyboards, mice, laptops and printers. Before this system, the company's records lived in separate places. The ERP brings them together in one website: customers and their payment terms, the product catalog and its price history, employees and their job history, departments, job positions, and sales transactions with their line items and payments. Staff can search, add, edit, archive and restore records from any browser, and every module reads from and writes to the same shared database, so everyone works from the same up-to-date information.

The system is designed to keep company data safe and traceable. Every user signs in with an account created by an administrator, and what they can do depends on their role: a User can view records, an Admin can also add, edit, archive and restore them, and a Superadmin has full access, including the Audit Log. Records are never permanently deleted. Deleting a record archives it so it can be restored later, and the database refuses to archive a record that other active records still depend on, such as a product that appears in a sale. Every change is stamped with who made it and when, and the full before-and-after history is kept in an audit log that cannot be edited.

The project was built by a five-person Scrum team over four two-week sprints. Each sprint started with planning, had a mid-sprint check, and ended with a review and a retrospective. Each member owned one role: Scrum Master, Developer, Database Administrator, Tester, or UI/UX Designer. The front end is a static HTML, CSS and JavaScript site deployed on Vercel. It uses Supabase for sign-in and data storage, and the database is PostgreSQL, built from HopeDB, the course's sample company database. All database changes are kept as numbered migration files, so any team member can rebuild the exact same database from scratch, and the team checked every sprint's work with written test cases, a permission matrix, and automated smoke and regression tests.
## Team members

| Member | Role |
|--------|------|
| Resa Tulauan | Scrum Master |
| Rhian Burasca | Developer |
| Archie Deloya | Database Administrator |
| Cassandra Garbosa | Tester |
| Katrice Bughaw | UI/UX Designer |

## About the website

The website is a static web app (HTML, CSS and JavaScript) deployed on **Vercel**. It uses
**Supabase** for sign-in and to store the data. Users sign in with an account created by an
administrator (self-registration is turned off), and what they can see and do depends on their role:

- **Superadmin**: full access, including the Audit Log
- **Admin**: can add, edit, archive and restore records
- **User**: can view records

| Page | What it does |
|------|--------------|
| Sign in / Dashboard (`index.html`) | Login, password reset, and the dashboard that opens each module |
| Customers (`customers.html`) | List, search, add, edit, archive and restore customers and their payment terms |
| Products (`products.html`) | Product catalog with effective-dated price history and current price |
| Employees (`employees.html`) | Employee records and each employee's job history timeline |
| Departments (`departments.html`) | Company departments |
| Jobs (`jobs.html`) | Job positions |
| Sales (`sales.html`) | Sales transactions, line items and payments |
| Audit Log (`audit-log.html`) | Superadmin-only record of changes made in the app |

Records are never really deleted: "delete" archives a record so it can be restored later.

## About HopeDB

HopeDB is the company database the system is built on, based on the course's `HopeDB_audit.sql`.
It runs on **PostgreSQL** and is built from the numbered files in `migrations/`.

**Core business tables**

| Table | What it holds |
|-------|---------------|
| `employee` | Employees: number, name, gender, birth date, hire date and separation date |
| `department` | Departments, e.g. Accounting, Sales Branch 1, Human Resource, IT, Warehouse |
| `job` | Job positions, e.g. President, Manager, Sales Agent, Clerk, Programmer, Analyst |
| `jobHistory` | Each employee's job, department and salary over time (by effective date) |
| `customer` | Customers, address and payment term (`COD`, `30D` or `45D`) |
| `product` | Products and their unit (`pc`, `ea`, `mtr`, `pkg`, `ltr`) |
| `priceHist` | Product prices over time; the current price is the latest effective date |
| `sales` | Sales transactions: date, customer and the sales agent (employee) |
| `salesDetail` | Products and quantities in each sale |
| `payment` | Payments (official receipts) made against sales |

**Added for the ERP**

- **Soft delete**: every table has an `is_deleted` flag, and `<table>_active` views show only
  non-archived rows. Hard `DELETE` is blocked.
- **Audit trail**: every row has a `stamp` (who changed it and when), and `audit_log` keeps the
  full history of old and new values.
- **User management**: `role`, `app_user`, `module`, `rights` and `user_permission` tables control
  which user can do what in each module (Customer, Product, Human Resources, Sales, Reports).

---

# Database setup (no Docker)

This repo builds the Hope, Inc. ERP database from **migrations** (numbered SQL files) using one
script, so every team member ends up with exactly the same database. It is based on the course's
`HopeDB_audit.sql`.

## What you need
- PostgreSQL 14+ installed locally (pgAdmin or `psql`)
- Python 3.10+

## Setup

1. **Get the code**: clone this repo, or click **Code → Download ZIP** on GitHub and extract it.
2. **Create an empty database** (once):
   ```
   psql -U postgres -c "CREATE DATABASE hope_erp;"
   ```
   (or create `hope_erp` in pgAdmin)
3. **Create your `.env`**: copy `.env.example` to `.env` and fill in your own PostgreSQL user and
   password. Never commit `.env`.
4. **Install dependencies**:
   ```
   python -m venv venv
   venv\Scripts\activate          # Windows
   source venv/bin/activate       # macOS / Linux
   pip install -r requirements.txt
   ```
5. **Run the migrations and the tests**:
   ```
   python run_migrations.py --test
   ```
   You should see `apply` for each of the 6 migrations, then `PASS` for both tests.
6. **Look around**:
   ```
   psql -U postgres -d hope_erp -c "\dt"
   psql -U postgres -d hope_erp -c "SELECT * FROM employee_active LIMIT 5;"
   ```

Running the script again is safe: migrations that already ran are skipped.

**Start over from zero:** the migrations never drop tables, so to reset, drop the database:
```
psql -U postgres -c "DROP DATABASE hope_erp;"
psql -U postgres -c "CREATE DATABASE hope_erp;"
python run_migrations.py --test
```

## The migrations

| File | What it does |
|------|--------------|
| `001_hope_base_tables_and_sample_data.sql` | The 10 Hope tables and all sample rows from `HopeDB_audit.sql` (without its `DROP TABLE` lines) |
| `002_audit_trail_and_soft_delete.sql` | Audit section of `HopeDB_audit.sql`: `is_deleted` + `stamp` columns, `audit_log`, triggers, `<table>_active` views |
| `003_user_management.sql` | `role`, `app_user` (role + blocked flag), `module`, `rights`, `user_permission` (soft delete), with the same stamp/audit triggers |
| `004_password_reset_token.sql` | Reset tokens: hashed, with expiry and used flag |
| `005_audit_user_logged_in_user.sql` | `audit_user()` now records the logged-in app user; adds `set_app_user()` |
| `006_seed_users_modules_rights.sql` | 3 roles, 5 modules, 36 rights, one superadmin per team member |

(`005` runs before the seed on purpose, so password hashes are never copied into `audit_log`.)

## Superadmin accounts
Migration 006 seeds legacy `app_user` rows with random, unusable password hashes. The current
browser login reads roles from `public.profiles`, not those rows. Each Supabase Auth user needs
a matching profile whose `id` is the Auth user UUID and whose `role` is `Admin` or `Superadmin`.


## Soft delete and the audit trail
- Rows are never really deleted. `UPDATE ... SET is_deleted = true` is a delete,
  `is_deleted = false` is a restore. Hard `DELETE` and `TRUNCATE` raise an error.
- Every row has a `stamp` like `EDIT archie.deloya@example.com 2026-11-16 11:18 AM`.
- `audit_log` keeps the full history (old and new values). It is append-only.
- Use `<table>_active` views (for example `customer_active`) to see only non-deleted rows.

## Browser prototype audit viewer
The static UI also includes an **Audit Log** page for Superadmin. Sign in through Supabase Auth
and open **Audit Log** from the dashboard or a module sidebar. Its browser-side events are stored
in localStorage under `hopeAuditLog`; they are separate from PostgreSQL's `audit_log`. This is
prototype-only logging and storage, not a secure production audit system.

## Supabase browser client
The static pages load `js/supabase.js`, which exposes `window.HopeSupabase`. The sign-in page
uses Supabase Auth email/password login and reads `id`, `full_name`, and `role` from the signed-in
user's `public.profiles` row. The profile ID must match the Supabase Auth user UUID. Disable
public sign-ups and invite users through **Authentication → Users**. The legacy
`db/supabase_auth_profile.sql` file targets `app_user` and `get_my_app_profile()`; it is not used
by the current `profiles`-based browser login.

The browser uses the project's publishable key, which is intended to be public. Never put a
`service_role` or secret key in browser code. Add the app URL to Supabase Auth's allowed redirect
URLs for password-reset links to work.

## Supabase customer table
After applying migrations `001` and `002`, run `db/supabase_customers.sql` in the Supabase SQL
Editor. It keeps the customer table to `custno`, `custname`, `address`, `payterm`, `is_deleted`,
and `stamp`, adds database-generated customer numbers, and configures row-level security.
Authenticated users can read active customers; inserts, edits, archiving, and restoring require an
`Admin` or `Superadmin` role in `public.profiles`.

## Supabase product catalog
After applying migrations `001` and `002`, run `db/supabase_products.sql` in the Supabase SQL
Editor. The Products page reads and writes only `product(prodcode, description, unit, is_deleted,
stamp)` and `pricehist(effdate, prodcode, unitprice, is_deleted, stamp)`. Product codes are
generated in the database; price history is keyed by product and effective date. Authenticated
users can read active products and prices, while product and price changes, archive, and restore
require an `Admin` or `Superadmin` role in `public.profiles`. Database triggers maintain stamps
and append audit rows. A product cannot be archived while active sales details or price-history
rows reference it. Apply the setup SQL before opening the connected Products page.

## Supabase employees
After applying migrations `001` and `002`, run `db/supabase_employees.sql` in the Supabase SQL
Editor. The Employees page reads and writes the existing employee fields `empno`, `lastname`,
`firstname`, `gender`, `birthdate`, `hiredate`, `sepdate`, `is_deleted`, and `stamp`. Employee
numbers are generated in the database. Authenticated users can read non-deleted employees; inserts,
edits, archive, and restore require an `Admin` or `Superadmin` role in `public.profiles`. Database
triggers maintain stamps and append audit rows, and prevent archiving an employee with active job
history or sales records.

## Supabase departments
After applying migrations `001` and `002`, run `db/supabase_departments.sql` in the Supabase SQL
Editor. The Departments page reads and writes `deptcode`, `deptname`, `is_deleted`, and `stamp`;
manager and location fields have been removed from the page. Department codes are generated in the
database as three-digit values. Authenticated users can read non-deleted departments; inserts,
edits, archive, and restore require an `Admin` or `Superadmin` role in `public.profiles`. Database
triggers maintain stamps and append audit rows, and prevent archiving a department with active job
history records.

Customer, product, employee, and department records are read and written in Supabase. The employee
Job Timeline and other module CRUD still use browser storage.

## Recording the logged-in user
The backend must say who is logged in, **inside the same transaction** as the change:

```sql
BEGIN;
SELECT set_app_user(3);        -- user_id of the logged-in account (fails if blocked or deleted)
UPDATE customer SET custname = 'New Name' WHERE custno = 'C0001';
COMMIT;

SELECT table_name, record_key, action, action_by, action_by_user_id, action_at
FROM audit_log ORDER BY audit_id DESC LIMIT 5;
```

`audit_user()` returns that account's e-mail, and `audit_log.action_by_user_id` holds the id.
If nothing was set (migrations, manual SQL in pgAdmin) it falls back to the database login, such as `postgres`.
The database cannot verify the id by itself: your backend must be the only thing that connects to it.

## Troubleshooting
- **connection refused**: PostgreSQL isn't running, or the port in `.env` is wrong.
- **password authentication failed**: check `DB_USER` and `DB_PASSWORD` in `.env`.
- **permission denied to create extension "pgcrypto"**: run once as a superuser:
  `psql -U postgres -d hope_erp -c "CREATE EXTENSION pgcrypto;"`
- **A migration failed**: it was rolled back. Fix it (only if it hasn't been merged) and re-run.


## Rebuild everything from the repo (S4-DBA-06)
On a new, empty database:
```
python db/sprint-4/S4-DBA-06_rebuild_check.py
```
It runs the 6 migrations, then every Sprint 2-4 script in `db/` in order, runs the delete-rule tests,
and checks that the three sales reports agree on the grand total.

## Website (static, deployed on Vercel)
All pages live in `html/`, scripts in `js/`, styles in `css/`. Open `html/index.html` with Live Server.
`vercel.json` deploys it as a static site and sends `/` to `/html/index.html`; `.vercelignore` keeps the
Python and SQL tooling out of the deployment.

| Page | What it does |
|------|--------------|
| `index.html` | Sign in, password reset and dashboard |
| `customers.html` | Customers |
| `products.html` | Products and price history |
| `employees.html` | Employees and job history |
| `departments.html` | Departments |
| `jobs.html` | Jobs |
| `sales.html` | Sales and payments |
| `audit-log.html` | Audit Log (Superadmin) |
