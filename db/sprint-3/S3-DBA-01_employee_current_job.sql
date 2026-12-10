-- S3-DBA-01  Views/queries: employee current job and department
-- Run AFTER HopeDB_audit.sql (needs is_deleted columns and the *_active views).
-- Safe to run twice.
--
-- Current job = the latest ACTIVE jobhistory row whose effdate is not in the future
-- (same rule as price_as_of() for prices). Ties cannot happen once S3-DBA-02 is applied.
-- These views show active rows only (what the User role sees). The Admin screens
-- query the base tables so they can also show soft-deleted rows.

-- 1. One row per active employee with the current job, department and salary.
--    LEFT JOINs: an employee with no job history yet (just added in the HR screen)
--    still appears, with NULL job columns.
DROP VIEW IF EXISTS employee_current_job;
CREATE VIEW employee_current_job AS
SELECT e.empno, e.lastname, e.firstname, e.gender, e.birthdate, e.hiredate, e.sepdate,
       (e.sepdate IS NOT NULL)  AS is_separated,
       h.jobcode, j.jobdesc,
       h.deptcode, d.deptname,
       h.salary,
       h.effdate                AS job_effdate
  FROM employee_active e
  LEFT JOIN LATERAL (
        SELECT jh.jobcode, jh.deptcode, jh.salary, jh.effdate
          FROM jobhistory jh
         WHERE jh.empno = e.empno
           AND NOT jh.is_deleted
           AND jh.effdate <= current_date
         ORDER BY jh.effdate DESC, jh.jobcode
         LIMIT 1) h ON TRUE
  LEFT JOIN job        j ON j.jobcode  = h.jobcode
  LEFT JOIN department d ON d.deptcode = h.deptcode;

-- 2. Full job history of each active employee, with job and department names.
--    is_current marks the row that employee_current_job reports
--    (feeds the History dialog and the Employee Job History report).
DROP VIEW IF EXISTS employee_job_history;
CREATE VIEW employee_job_history AS
SELECT h.empno, e.lastname, e.firstname,
       h.effdate, h.jobcode, j.jobdesc, h.deptcode, d.deptname, h.salary,
       (h.effdate = (SELECT max(x.effdate)
                       FROM jobhistory x
                      WHERE x.empno = h.empno
                        AND NOT x.is_deleted
                        AND x.effdate <= current_date)) AS is_current
  FROM jobhistory_active h
  JOIN employee_active   e ON e.empno    = h.empno
  LEFT JOIN job          j ON j.jobcode  = h.jobcode
  LEFT JOIN department   d ON d.deptcode = h.deptcode;

-- 3. Tests: each check prints PASS or aborts. Temporary rows are rolled back.
DO $$
DECLARE
  r   RECORD;
  v_a INT;
  v_b INT;
BEGIN
  -- 1. latest effdate wins: 00007 went ANYS -> MGR -> VP
  SELECT * INTO r FROM employee_current_job WHERE empno = '00007';
  IF r.jobcode <> 'VP' OR r.deptcode <> 'IT' OR r.salary <> 80000 THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='00007 should be VP/IT/80000, got '||r.jobcode||'/'||r.deptcode||'/'||r.salary;
  END IF;
  RAISE NOTICE 'PASS 1: 00007 current = % % % %', r.jobcode, r.jobdesc, r.deptcode, r.salary;

  -- 2. same job, different department: 00013 moved BR2 -> BR1 on 2011-03-01
  SELECT * INTO r FROM employee_current_job WHERE empno = '00013';
  IF r.deptcode <> 'BR1' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='00013 should be in BR1, got '||r.deptcode;
  END IF;
  RAISE NOTICE 'PASS 2: 00013 current department = % (%)', r.deptcode, r.deptname;

  -- 3. rows entered out of date order: 00043 current must be the 2011-06-01 row
  SELECT * INTO r FROM employee_current_job WHERE empno = '00043';
  IF r.job_effdate <> DATE '2011-06-01' OR r.deptcode <> 'EXC' THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='00043 should be the 2011-06-01 EXC row';
  END IF;
  RAISE NOTICE 'PASS 3: 00043 current = % % since %', r.jobcode, r.deptcode, r.job_effdate;

  -- 4. exactly one row per active employee
  SELECT count(*) INTO v_a FROM employee_active;
  SELECT count(*) INTO v_b FROM employee_current_job;
  IF v_a <> v_b THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='employee_current_job has '||v_b||' rows, employee_active has '||v_a;
  END IF;
  RAISE NOTICE 'PASS 4: one row per active employee (%)', v_b;

  -- 5. exactly one is_current row per employee that has history
  SELECT count(*) INTO v_a
    FROM (SELECT empno FROM employee_job_history WHERE is_current GROUP BY empno HAVING count(*) > 1) x;
  IF v_a > 0 THEN
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE=v_a||' employee(s) have more than one current history row';
  END IF;
  RAISE NOTICE 'PASS 5: at most one current history row per employee';

  -- 6. a future-dated row is ignored until its date (temp row, rolled back)
  BEGIN
    INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode)
    VALUES ('00001', 'MGR', DATE '2999-01-01', 99999, 'IT');
    SELECT * INTO r FROM employee_current_job WHERE empno = '00001';
    IF r.jobcode <> 'PR2' THEN
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='future row was used as current job: '||r.jobcode;
    END IF;
    RAISE NOTICE 'PASS 6: future-dated row ignored (00001 still %)', r.jobcode;
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 7. soft-deleted history rows are ignored: delete 00007's VP row, current falls back to MGR
  BEGIN
    UPDATE jobhistory SET is_deleted = true
     WHERE empno = '00007' AND jobcode = 'VP' AND effdate = DATE '2011-03-31';
    SELECT * INTO r FROM employee_current_job WHERE empno = '00007';
    IF r.jobcode <> 'MGR' THEN
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='deleted row still used: '||r.jobcode;
    END IF;
    RAISE NOTICE 'PASS 7: soft-deleted history row ignored (00007 falls back to %)', r.jobcode;
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 8. employee with no history still listed, job columns NULL (temp row, rolled back)
  BEGIN
    INSERT INTO employee (empno, lastname, firstname, gender, birthdate, hiredate)
    VALUES ('99999', 'Test', 'NoHistory', 'F', DATE '1990-01-01', DATE '2026-01-01');
    SELECT * INTO r FROM employee_current_job WHERE empno = '99999';
    IF NOT FOUND OR r.jobcode IS NOT NULL THEN
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='employee without history should appear with NULL job';
    END IF;
    RAISE NOTICE 'PASS 8: employee without history listed with NULL job';
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;
END $$;

-- 4. Example queries (used by the HR screens and reports)

-- Current job and department of one employee
SELECT empno, lastname, firstname, jobcode, jobdesc, deptcode, deptname, salary, job_effdate
  FROM employee_current_job WHERE empno = '00007';

-- Active Employees report: employees with no separation date
SELECT empno, lastname, firstname, gender, birthdate, hiredate
  FROM employee_current_job WHERE NOT is_separated ORDER BY empno;

-- Headcount and total salary per department (separated employees excluded;
-- departments with nobody still show 0)
SELECT d.deptcode, d.deptname,
       count(c.empno)               AS headcount,
       coalesce(sum(c.salary), 0)   AS total_salary
  FROM department_active d
  LEFT JOIN employee_current_job c ON c.deptcode = d.deptcode AND NOT c.is_separated
 GROUP BY d.deptcode, d.deptname
 ORDER BY d.deptcode;

-- Employee Job History report for one employee, newest first
SELECT effdate, jobcode, jobdesc, deptcode, deptname, salary, is_current
  FROM employee_job_history WHERE empno = '00013' ORDER BY effdate DESC;

-- Active employees that have no current job (expect 0 rows)
SELECT empno, lastname, firstname FROM employee_current_job WHERE jobcode IS NULL;
