"""S4-DBA-06  Final DB review: rebuild the database from the repository and check it.

Run from the project root, with .env pointing at a NEW, EMPTY database:
    python S4-DBA-06_rebuild_check.py

It runs the migrations, then every Sprint 2-4 SQL script in dependency order, and
stops at the first error. It refuses to run on a database that already has tables.
"""
import os
import subprocess
import sys

import psycopg2
from dotenv import load_dotenv

# Order matters: the demo data (05) runs before the delete tests (04).
SCRIPTS = [
    "S2-DBA-01_views_indexes.sql",
    "S2-DBA-02_price_as_of.sql",
    "S2-DBA-03_constraints.sql",
    "S2-DBA-05_demo_data.sql",
    "S2-DBA-04_delete_checks_test.sql",
    "S2-DBA-06_perf_tuning.sql",
    "S3-DBA-01_employee_current_job.sql",
    "S3-DBA-02_jobhistory_validation.sql",
    "S3-DBA-03_app_user_empno.sql",
    "S3-DBA-05_hr_demo_data.sql",
    "S3-DBA-04_delete_checks_test.sql",
    "S3-DBA-06_indexes.sql",
    "S4-DBA-01_sales_totals.sql",
    "S4-DBA-02_payment_balance.sql",
    "S4-DBA-03_report_queries.sql",
    "S4-DBA-04_audit_log_query.sql",
    "S4-DBA-05_sales_delete_rules_test.sql",
]


def connect():
    conn = psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
    )
    conn.autocommit = True
    return conn


load_dotenv()
conn = connect()
cur = conn.cursor()
cur.execute("SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'")
if cur.fetchone()[0]:
    sys.exit(f"Database '{os.getenv('DB_NAME')}' is not empty. Use a new, empty database.")
conn.close()

subprocess.run([sys.executable, "run_migrations.py"], check=True)

conn = connect()
cur = conn.cursor()
for name in SCRIPTS:
    try:
        with open(name, encoding="utf-8") as f:
            cur.execute(f.read())
    except Exception as e:
        sys.exit(f"FAIL    {name}: {str(e).strip()}")
    print(f"PASS    {name}")

# The three sales reports and the sales list must agree on the grand total
cur.execute("""
    SELECT (SELECT sum(total_amount) FROM v_sales_total),
           (SELECT sum(total_sales)  FROM rpt_top_customers(NULL, NULL, NULL)),
           (SELECT sum(sales_amount) FROM rpt_top_products(NULL, NULL, NULL)),
           (SELECT sum(total_amount) FROM rpt_top_sales(NULL, NULL, NULL))
""")
totals = cur.fetchone()
if len(set(totals)) != 1:
    sys.exit(f"FAIL    report totals differ: {totals}")
print(f"PASS    report totals agree ({totals[0]})")
print("Done. The database rebuilds cleanly.")
