# Hope, Inc. ERP – Database Setup (no Docker)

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

## Supabase jobs
After applying migrations `001` and `002`, run `db/supabase_jobs.sql` in the Supabase SQL Editor.
The Jobs page reads and writes `jobcode`, `jobdesc`, `is_deleted`, and `stamp`; department,
employment type, salary, and extra description fields have been removed. Job codes are generated
in the database as `J001` through `J999`. Authenticated users can read non-deleted jobs; inserts,
edits, archive, and restore require an `Admin` or `Superadmin` role in `public.profiles`. Database
triggers maintain stamps and append audit rows, and prevent archiving a job with active job-history
records.

## Supabase sales
After applying migrations `001` and `002`, then the customer, employee, and product setup scripts,
run `db/supabase_sales.sql` in the Supabase SQL Editor. The Sales page reads and writes
`sales(transno, salesdate, custno, empno, is_deleted, stamp)`,
`salesdetail(transno, prodcode, quantity, is_deleted, stamp)`, and
`payment(orno, paydate, amount, transno, is_deleted, stamp)`. Transaction and receipt numbers are
generated by the database. Sale changes and detail changes are saved in one database transaction;
payment inserts lock the sale and validate the amount against its effective-dated product prices
and existing payments. Database triggers maintain stamps and append audit rows, and prevent
archiving a sale while active details or payments remain. Authenticated users can read active sales;
inserts, edits, payments, archive, and restore require an `Admin` or `Superadmin` role in
`public.profiles`. Existing browser-stored demo sales and payments are not migrated automatically.

Customer, product, employee, department, job, and sales records are read and written in Supabase.
The employee Job Timeline and other module CRUD still use browser storage.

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
