-- S3-DBA-04  Verify child-record delete checks for employee, department, job
-- The rule lives in trg_check_children (HopeDB_audit.sql). This script only tests it:
--   employee   -> blocked by active jobhistory or active sales
--   department -> blocked by active jobhistory
--   job        -> blocked by active jobhistory
-- Requires S3-DBA-05 demo rows (90001, 90002, ZZD, ZZJB). Run 05 first.
-- Output appears as NOTICE lines: every line should start with PASS.
-- If any check fails, the script aborts and nothing is kept.
-- On success everything is restored, so the script can be run again.

DO $$
DECLARE
  v_stamp TEXT;
BEGIN
  -- 1. Employee WITH active job history must be blocked
  BEGIN
    UPDATE employee SET is_deleted = true WHERE empno = '00001';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='00001 was deleted but has job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 1: employee with job history blocked -> %', SQLERRM;
  END;

  -- 2. Employee WITH active sales (and no job history) must be blocked
  --    (temporary sale, rolled back)
  BEGIN
    INSERT INTO sales (transno, salesdate, custno, empno)
    VALUES ('TR900001', current_date, 'C0001', '90001');
    BEGIN
      UPDATE employee SET is_deleted = true WHERE empno = '90001';
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='90001 was deleted but has a sale';
    EXCEPTION WHEN raise_exception THEN
      RAISE NOTICE 'PASS 2: employee with sales blocked -> %', SQLERRM;
    END;
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 3. Department WITH active job history must be blocked
  BEGIN
    UPDATE department SET is_deleted = true WHERE deptcode = 'IT';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='IT was deleted but has job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 3: department with job history blocked -> %', SQLERRM;
  END;

  -- 4. Job WITH active job history must be blocked
  BEGIN
    UPDATE job SET is_deleted = true WHERE jobcode = 'PRES';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='PRES was deleted but has job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 4: job with job history blocked -> %', SQLERRM;
  END;

  -- 5. Hard DELETE must be blocked on all three tables
  BEGIN
    DELETE FROM employee WHERE empno = '90001';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='hard delete of employee was allowed';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 5a: hard delete of employee blocked -> %', SQLERRM;
  END;
  BEGIN
    DELETE FROM department WHERE deptcode = 'ZZD';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='hard delete of department was allowed';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 5b: hard delete of department blocked -> %', SQLERRM;
  END;
  BEGIN
    DELETE FROM job WHERE jobcode = 'ZZJB';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='hard delete of job was allowed';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 5c: hard delete of job blocked -> %', SQLERRM;
  END;

  -- 6. Demo rows are still referenced by 90002's history: all three blocked
  BEGIN
    UPDATE employee SET is_deleted = true WHERE empno = '90002';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='90002 was deleted but has job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 6a: demo employee 90002 blocked -> %', SQLERRM;
  END;
  BEGIN
    UPDATE department SET is_deleted = true WHERE deptcode = 'ZZD';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='ZZD was deleted but is used by job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 6b: demo department ZZD blocked -> %', SQLERRM;
  END;
  BEGIN
    UPDATE job SET is_deleted = true WHERE jobcode = 'ZZJB';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='ZZJB was deleted but is used by job history';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 6c: demo job ZZJB blocked -> %', SQLERRM;
  END;

  -- 7. Soft-deleted children do not block: delete 90002's history, then all three succeed
  UPDATE jobhistory SET is_deleted = true WHERE empno = '90002';
  SELECT stamp INTO v_stamp FROM jobhistory WHERE empno = '90002' LIMIT 1;
  IF v_stamp NOT LIKE 'DELETE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad stamp after history delete: '||v_stamp;
  END IF;

  UPDATE employee   SET is_deleted = true WHERE empno = '90002';
  UPDATE department SET is_deleted = true WHERE deptcode = 'ZZD';
  UPDATE job        SET is_deleted = true WHERE jobcode = 'ZZJB';

  SELECT stamp INTO v_stamp FROM employee WHERE empno = '90002';
  IF v_stamp NOT LIKE 'DELETE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad employee stamp after delete: '||v_stamp;
  END IF;
  SELECT stamp INTO v_stamp FROM department WHERE deptcode = 'ZZD';
  IF v_stamp NOT LIKE 'DELETE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad department stamp after delete: '||v_stamp;
  END IF;
  SELECT stamp INTO v_stamp FROM job WHERE jobcode = 'ZZJB';
  IF v_stamp NOT LIKE 'DELETE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad job stamp after delete: '||v_stamp;
  END IF;
  RAISE NOTICE 'PASS 7: after the history is soft-deleted, employee 90002, department ZZD and job ZZJB soft-delete (stamp DELETE)';

  -- 8. They disappear from the active views
  IF EXISTS (SELECT 1 FROM employee_active   WHERE empno = '90002')
  OR EXISTS (SELECT 1 FROM department_active WHERE deptcode = 'ZZD')
  OR EXISTS (SELECT 1 FROM job_active        WHERE jobcode = 'ZZJB') THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='deleted row still in an *_active view';
  END IF;
  RAISE NOTICE 'PASS 8: hidden from employee_active, department_active, job_active';

  -- 9. Restore works and stamps say RESTORE
  UPDATE employee   SET is_deleted = false WHERE empno = '90002';
  UPDATE department SET is_deleted = false WHERE deptcode = 'ZZD';
  UPDATE job        SET is_deleted = false WHERE jobcode = 'ZZJB';
  UPDATE jobhistory SET is_deleted = false WHERE empno = '90002';

  SELECT stamp INTO v_stamp FROM employee WHERE empno = '90002';
  IF v_stamp NOT LIKE 'RESTORE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad employee stamp after restore: '||v_stamp;
  END IF;
  SELECT stamp INTO v_stamp FROM department WHERE deptcode = 'ZZD';
  IF v_stamp NOT LIKE 'RESTORE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad department stamp after restore: '||v_stamp;
  END IF;
  SELECT stamp INTO v_stamp FROM job WHERE jobcode = 'ZZJB';
  IF v_stamp NOT LIKE 'RESTORE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad job stamp after restore: '||v_stamp;
  END IF;
  RAISE NOTICE 'PASS 9: restored (stamp RESTORE)';

  -- 10. Employee with no history and no sales: delete + restore
  UPDATE employee SET is_deleted = true  WHERE empno = '90001';
  SELECT stamp INTO v_stamp FROM employee WHERE empno = '90001';
  IF v_stamp NOT LIKE 'DELETE %' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad stamp after delete: '||v_stamp;
  END IF;
  UPDATE employee SET is_deleted = false WHERE empno = '90001';
  RAISE NOTICE 'PASS 10: employee without children deleted and restored';
END $$;

-- 11. Audit trail for the happy path (expect ADD/DELETE/RESTORE rows for the demo keys)
SELECT audit_id, table_name, action, record_key, action_by
  FROM audit_log
 WHERE record_key IN ('90001', '90002', 'ZZD', 'ZZJB')
    OR record_key LIKE '90002|%'
 ORDER BY audit_id;
