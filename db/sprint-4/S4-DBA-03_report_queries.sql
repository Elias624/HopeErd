-- S4-DBA-03  Report queries (the seven reports, Student Guide section 3.7)
-- Run AFTER S4-DBA-01 and S3-DBA-01. Safe to run twice.
--
-- Each report is a function, so the backend calls it with parameters:
--     SELECT * FROM rpt_top_customers('2010-01-01', '2010-12-31', 10);
-- A NULL date means "no limit" on that side. A NULL Top N returns all rows.
-- Soft-deleted rows never appear. The backend must check the report's right (RPT_*).

-- 1. Product Master List (RPT_PRODUCT_MASTER)
CREATE OR REPLACE FUNCTION rpt_product_master()
RETURNS TABLE (prodcode TEXT, description TEXT, unit TEXT, current_price NUMERIC)
LANGUAGE sql STABLE AS $$
    SELECT p.prodcode::TEXT, p.description::TEXT, p.unit::TEXT,
           price_as_of(p.prodcode, current_date)
      FROM product p
     WHERE NOT p.is_deleted
     ORDER BY p.prodcode;
$$;

-- 2. Active Employees: no separation date (RPT_ACTIVE_EMP)
CREATE OR REPLACE FUNCTION rpt_active_employees()
RETURNS TABLE (empno TEXT, lastname TEXT, firstname TEXT, gender TEXT,
               birthdate DATE, hiredate DATE)
LANGUAGE sql STABLE AS $$
    SELECT e.empno::TEXT, e.lastname::TEXT, e.firstname::TEXT, e.gender::TEXT,
           e.birthdate::DATE, e.hiredate::DATE
      FROM employee e
     WHERE NOT e.is_deleted AND e.sepdate IS NULL
     ORDER BY e.lastname, e.firstname, e.empno;
$$;

-- 3. All Employees, including separated (RPT_ALL_EMP)
CREATE OR REPLACE FUNCTION rpt_all_employees()
RETURNS TABLE (empno TEXT, lastname TEXT, firstname TEXT, gender TEXT,
               birthdate DATE, hiredate DATE, sepdate DATE, status TEXT)
LANGUAGE sql STABLE AS $$
    SELECT e.empno::TEXT, e.lastname::TEXT, e.firstname::TEXT, e.gender::TEXT,
           e.birthdate::DATE, e.hiredate::DATE, e.sepdate::DATE,
           CASE WHEN e.sepdate IS NULL THEN 'Active' ELSE 'Separated' END
      FROM employee e
     WHERE NOT e.is_deleted
     ORDER BY e.lastname, e.firstname, e.empno;
$$;