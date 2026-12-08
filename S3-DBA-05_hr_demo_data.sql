-- S3-DBA-05  HR demo data: employees, job, department, job history
-- Idempotent: safe to run twice. Run BEFORE S3-DBA-04 and AFTER S3-DBA-01/02.
-- Stamps are filled automatically by the triggers.
-- Demo codes all start with '9000' (employees) or 'ZZ' (job, department) so they are easy to spot.

-- Department and job used only by the demo employee 90002
INSERT INTO department (deptcode, deptname) VALUES ('ZZD', 'Demo Department')
ON CONFLICT DO NOTHING;

INSERT INTO job (jobcode, jobdesc) VALUES ('ZZJB', 'Demo Job')
ON CONFLICT DO NOTHING;

-- 90001: no job history, no sales  -> demo of a successful soft delete
-- 90002: two job history rows      -> demo of "current job = latest date" and of a BLOCKED delete
-- 90003: has a separation date but the record is still active
-- 90004: separation date AND soft-deleted (like E-004 in the Student Guide, Figure 15).
--        sepdate = left the company; is_deleted = record removed from the system. Not the same thing.
INSERT INTO employee (empno, lastname, firstname, gender, birthdate, hiredate, sepdate) VALUES
  ('90001', 'Demo', 'NoHistory',   'F', '1995-05-05', '2026-01-05', NULL),
  ('90002', 'Demo', 'WithHistory', 'M', '1992-03-15', '2026-01-05', NULL),
  ('90003', 'Demo', 'Separated',   'F', '1988-09-09', '2020-03-02', '2026-06-30'),
  ('90004', 'Demo', 'SepDeleted',  'M', '1985-12-12', '2018-05-01', '2025-12-31')
ON CONFLICT DO NOTHING;

INSERT INTO jobhistory (empno, jobcode, effdate, salary, deptcode) VALUES
  ('90002', 'ZZJB', '2026-01-05', 30000, 'ZZD'),
  ('90002', 'ZZJB', '2026-04-01', 33000, 'ZZD'),   -- raise: this is the current row
  ('90003', 'CLK1', '2020-03-02', 34000, 'WHS')
ON CONFLICT DO NOTHING;

-- 90004 shown as deleted (nothing references it, so the delete check allows it)
UPDATE employee SET is_deleted = true WHERE empno = '90004' AND NOT is_deleted;

-- Checks
SELECT empno, lastname, firstname, jobcode, deptcode, salary, job_effdate, is_separated
  FROM employee_current_job WHERE empno LIKE '9000%' ORDER BY empno;
-- expect: 90001 (job columns NULL), 90002 ZZJB ZZD 33000.00 2026-04-01, 90003 CLK1 WHS 34000.00 separated
-- 90004 is not listed: soft-deleted rows are hidden from the active views

SELECT empno, sepdate, is_deleted, stamp FROM employee WHERE empno LIKE '9000%' ORDER BY empno;
-- expect: 90004 has both a sepdate and is_deleted = true

SELECT * FROM employee_job_history WHERE empno = '90002' ORDER BY effdate DESC;
-- expect: 2026-04-01 33000 is_current = t, 2026-01-05 30000 is_current = f
