-- S3-DBA-06  Indexes for the HR and Sales-by-employee lookups
-- Run AFTER HopeDB_audit.sql, S2-DBA-06 (creates pg_trgm) and S3-DBA-02. Safe to run twice.
-- Backup and restore: see S3-DBA-06_backup_restore.sh
--
-- All indexes are partial (WHERE NOT is_deleted), like the Sprint 2 ones, so they stay
-- small and match what the User role sees. Queries must include NOT is_deleted
-- (or read the *_active views) to use them.
--
-- Already covered, so NOT created again:
--   jobhistory (empno, effdate)  -> ux_jobhistory_emp_effdate_active (S3-DBA-02)
--   app_user (empno)             -> ux_app_user_empno_active (S3-DBA-03)

CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- may need a superuser once

-- 1. Delete checks (trg_check_children): "does this department / job still have active history?"
CREATE INDEX IF NOT EXISTS ix_jobhistory_deptcode_active
    ON jobhistory (deptcode) WHERE NOT is_deleted;

CREATE INDEX IF NOT EXISTS ix_jobhistory_jobcode_active
    ON jobhistory (jobcode) WHERE NOT is_deleted;

-- 2. Delete check for employee ("any active sales?") and sales by salesperson
CREATE INDEX IF NOT EXISTS ix_sales_empno_active
    ON sales (empno) WHERE NOT is_deleted;

-- 3. HR search box ("filters rows as you type", contains search with ILIKE '%text%').
--    The trigram indexes also speed up 'text%' searches. A trigram index needs at
--    least 3 typed characters; shorter searches fall back to a normal scan (fine for
--    a table this size).
CREATE INDEX IF NOT EXISTS ix_employee_lastname_trgm
    ON employee USING gin (lastname gin_trgm_ops) WHERE NOT is_deleted;

CREATE INDEX IF NOT EXISTS ix_employee_firstname_trgm
    ON employee USING gin (firstname gin_trgm_ops) WHERE NOT is_deleted;

-- 4. Verification: the indexes exist
SELECT indexname FROM pg_indexes
 WHERE tablename IN ('employee','jobhistory','sales','app_user')
   AND (indexname LIKE 'ix\_%' OR indexname LIKE 'ux\_%')
 ORDER BY indexname;

-- 5. Verification: the planner can use them.
--    The tables are tiny, so PostgreSQL normally prefers a sequential scan; seq scans
--    are switched off inside this transaction only to show that each index is usable.
BEGIN;
SET LOCAL enable_seqscan = off;

EXPLAIN SELECT count(*) FROM jobhistory WHERE deptcode = 'IT'   AND NOT is_deleted;   -- ix_jobhistory_deptcode_active
EXPLAIN SELECT count(*) FROM jobhistory WHERE jobcode  = 'PRES' AND NOT is_deleted;   -- ix_jobhistory_jobcode_active
EXPLAIN SELECT count(*) FROM sales      WHERE empno    = '00005' AND NOT is_deleted;  -- ix_sales_empno_active
EXPLAIN SELECT empno FROM employee WHERE NOT is_deleted AND lastname  ILIKE '%smi%';  -- ix_employee_lastname_trgm
EXPLAIN SELECT empno FROM employee WHERE NOT is_deleted AND firstname ILIKE '%joh%';  -- ix_employee_firstname_trgm
EXPLAIN SELECT * FROM jobhistory WHERE empno = '00007' AND NOT is_deleted
 ORDER BY effdate DESC LIMIT 1;                                                        -- ux_jobhistory_emp_effdate_active
ROLLBACK;
