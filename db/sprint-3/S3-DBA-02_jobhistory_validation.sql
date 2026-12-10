-- S3-DBA-02  Job history validation: no duplicate effective dates
-- Run AFTER HopeDB_audit.sql. Safe to run twice.
--
-- Rule: one employee cannot have two ACTIVE jobhistory rows with the same effdate.
-- The primary key (empno, jobcode, effdate) only stops the same job twice on one day.
-- It would still allow ('00001','PR1','2010-05-11') and ('00001','MGR','2010-05-11')
-- together, and then "current job" would be ambiguous.
-- Soft-deleted rows do not count, so a mistaken row can be deleted and re-entered.
-- The app should treat SQLSTATE 23505 on this index as "That employee already has
-- a job history entry on that date."

-- 1. Pre-check. The unique index cannot be built while duplicates exist.
--    If this fails, list them with:
--      SELECT empno, effdate, count(*), string_agg(jobcode, ', ')
--        FROM jobhistory WHERE NOT is_deleted
--       GROUP BY empno, effdate HAVING count(*) > 1;
--    then soft-delete or re-date the wrong rows and run this script again.
DO $$
DECLARE v_n INT;
BEGIN
  SELECT count(*) INTO v_n FROM (
      SELECT 1 FROM jobhistory WHERE NOT is_deleted
       GROUP BY empno, effdate HAVING count(*) > 1) d;
  IF v_n > 0 THEN
    RAISE EXCEPTION '% employee/date pair(s) already have duplicate effective dates. Fix them first (see the query in this script).', v_n;
  END IF;
END $$;

-- 2. The rule
CREATE UNIQUE INDEX IF NOT EXISTS ux_jobhistory_emp_effdate_active
    ON jobhistory (empno, effdate) WHERE NOT is_deleted;
-- This index also serves "history of employee X, newest first" and the
-- current-job lookup in employee_current_job (S3-DBA-01), so no extra
-- (empno, effdate DESC) index is needed.

-- 3. Tests. Each must be rejected or allowed as stated; temporary rows are rolled back.
DO $$
BEGIN
  -- 1. different job, same employee, same date: rejected
  BEGIN
    INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode)
    VALUES ('00001', 'MGR', DATE '2010-05-11', 60000, 'IT');
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: different job on an existing date';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'PASS 1: different job on same date rejected';
  END;

  -- 2. same job, same date: rejected (primary key)
  BEGIN
    INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode)
    VALUES ('00001', 'PR1', DATE '2010-05-11', 48000, 'IT');
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: same job on an existing date';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'PASS 2: same job on same date rejected';
  END;

  -- 3. editing a row's date onto another row's date: rejected
  BEGIN
    UPDATE jobhistory SET effdate = DATE '2010-05-11'
     WHERE empno = '00001' AND jobcode = 'PR2' AND effdate = DATE '2010-12-01';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: edit onto an existing date';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'PASS 3: edit onto an existing date rejected';
  END;

  -- 4. a new date is accepted (temp row, rolled back)
  BEGIN
    INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode)
    VALUES ('00001', 'MGR', DATE '2011-06-01', 60000, 'IT');
    RAISE NOTICE 'PASS 4: a new effective date is accepted';
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 5 and 6. a soft-deleted row frees its date; restoring it then clashes
  BEGIN
    UPDATE jobhistory SET is_deleted = true
     WHERE empno = '00001' AND jobcode = 'PR1' AND effdate = DATE '2010-05-11';
    INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode)
    VALUES ('00001', 'MGR', DATE '2010-05-11', 60000, 'IT');
    RAISE NOTICE 'PASS 5: date of a soft-deleted row can be reused';

    BEGIN
      UPDATE jobhistory SET is_deleted = false
       WHERE empno = '00001' AND jobcode = 'PR1' AND effdate = DATE '2010-05-11';
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: restore onto a taken date';
    EXCEPTION WHEN unique_violation THEN
      RAISE NOTICE 'PASS 6: restoring onto a taken date rejected';
    END;

    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;
END $$;

-- 4. Verification: the index exists, and no duplicates remain (expect 0 rows)
SELECT indexname, indexdef FROM pg_indexes WHERE indexname = 'ux_jobhistory_emp_effdate_active';

SELECT empno, effdate, count(*) FROM jobhistory WHERE NOT is_deleted
 GROUP BY empno, effdate HAVING count(*) > 1;
