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
-- 4. Employee Job History, newest first (RPT_EMP_JOBHIST)
CREATE OR REPLACE FUNCTION rpt_employee_job_history(p_empno TEXT)
RETURNS TABLE (effdate DATE, jobcode TEXT, jobdesc TEXT,
               deptcode TEXT, deptname TEXT, salary NUMERIC)
LANGUAGE sql STABLE AS $$
    SELECT h.effdate::DATE, h.jobcode::TEXT, h.jobdesc::TEXT,
           h.deptcode::TEXT, h.deptname::TEXT, h.salary::NUMERIC
      FROM employee_job_history h
     WHERE h.empno = p_empno
     ORDER BY h.effdate DESC, h.jobcode;
$$;

-- 5. Top Customers by sales amount (RPT_TOP_CUSTOMERS)
CREATE OR REPLACE FUNCTION rpt_top_customers(
    p_from DATE DEFAULT NULL, p_to DATE DEFAULT NULL, p_top INT DEFAULT 10)
RETURNS TABLE (rank BIGINT, custno TEXT, custname TEXT, total_sales NUMERIC)
LANGUAGE sql STABLE AS $$
    SELECT row_number() OVER (ORDER BY sum(t.total_amount) DESC, t.custno),
           t.custno::TEXT, t.custname::TEXT, sum(t.total_amount)
      FROM v_sales_total t
     WHERE (p_from IS NULL OR t.salesdate >= p_from)
       AND (p_to   IS NULL OR t.salesdate <= p_to)
       AND t.custno IS NOT NULL
     GROUP BY t.custno, t.custname
     ORDER BY 1
     LIMIT p_top;
$$;

-- 6. Top Products by sales amount, with quantity (RPT_TOP_PRODUCTS)
CREATE OR REPLACE FUNCTION rpt_top_products(
    p_from DATE DEFAULT NULL, p_to DATE DEFAULT NULL, p_top INT DEFAULT 10)
RETURNS TABLE (rank BIGINT, prodcode TEXT, description TEXT,
               qty_sold NUMERIC, sales_amount NUMERIC)
LANGUAGE sql STABLE AS $$
    SELECT row_number() OVER (ORDER BY coalesce(sum(l.line_amount), 0) DESC, l.prodcode),
           l.prodcode::TEXT, l.description::TEXT,
           sum(l.quantity), coalesce(sum(l.line_amount), 0)
      FROM v_sales_line l
     WHERE (p_from IS NULL OR l.salesdate >= p_from)
       AND (p_to   IS NULL OR l.salesdate <= p_to)
     GROUP BY l.prodcode, l.description
     ORDER BY 1
     LIMIT p_top;
$$;

-- 7. Top Sales: the biggest single transactions (RPT_TOP_SALES)
CREATE OR REPLACE FUNCTION rpt_top_sales(
    p_from DATE DEFAULT NULL, p_to DATE DEFAULT NULL, p_top INT DEFAULT 10)
RETURNS TABLE (rank BIGINT, transno TEXT, salesdate DATE,
               custname TEXT, employee_name TEXT, total_amount NUMERIC)
LANGUAGE sql STABLE AS $$
    SELECT row_number() OVER (ORDER BY t.total_amount DESC, t.transno),
           t.transno::TEXT, t.salesdate::DATE, t.custname::TEXT,
           t.employee_name::TEXT, t.total_amount::NUMERIC
      FROM v_sales_total t
     WHERE (p_from IS NULL OR t.salesdate >= p_from)
       AND (p_to   IS NULL OR t.salesdate <= p_to)
     ORDER BY 1
     LIMIT p_top;
$$;

-- Usage
SELECT * FROM rpt_product_master() LIMIT 5;
SELECT * FROM rpt_active_employees() LIMIT 5;
SELECT * FROM rpt_all_employees() LIMIT 5;
SELECT * FROM rpt_employee_job_history('00007');
SELECT * FROM rpt_top_customers(NULL, NULL, 5);
SELECT * FROM rpt_top_products(NULL, NULL, 5);
SELECT * FROM rpt_top_sales(NULL, NULL, 5);
