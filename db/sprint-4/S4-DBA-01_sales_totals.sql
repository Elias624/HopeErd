-- S4-DBA-01  Query: sales totals and line amounts
-- Run AFTER the migrations and S2-DBA-02 (price_as_of, v_saleline). Safe to run twice.
--
-- Totals are calculated, never stored. Each line is quantity x the price in force
-- on the sale date, rounded to 2 decimals. The total is the sum of the rounded lines,
-- so it always matches what the Sale Details screen adds up to.
-- Soft-deleted sales and lines are left out.

-- 1. Line amounts (Sale Details screen)
CREATE OR REPLACE VIEW v_sales_line AS
SELECT l.transno, l.salesdate, l.custno, l.empno,
       l.prodcode, p.description, p.unit,
       l.quantity, l.unitprice,
       round(l.linetotal, 2) AS line_amount        -- NULL = no price on that date
  FROM v_saleline l
  JOIN product p ON p.prodcode = l.prodcode;

-- 2. One row per active sale (Sales list). A sale with no lines shows 0.00.
CREATE OR REPLACE VIEW v_sales_total AS
SELECT s.transno, s.salesdate,
       s.custno, c.custname,
       s.empno, e.firstname || ' ' || e.lastname AS employee_name,
       count(l.prodcode)                              AS line_count,
       coalesce(sum(l.line_amount), 0)::NUMERIC(14,2) AS total_amount,
       count(l.prodcode) - count(l.line_amount)       AS unpriced_lines   -- should be 0
  FROM sales s
  LEFT JOIN customer     c ON c.custno  = s.custno
  LEFT JOIN employee     e ON e.empno   = s.empno
  LEFT JOIN v_sales_line l ON l.transno = s.transno
 WHERE NOT s.is_deleted
 GROUP BY s.transno, s.salesdate, s.custno, c.custname, s.empno, e.firstname, 
 -- Usage
SELECT * FROM v_sales_line  WHERE transno = 'TR000001' ORDER BY prodcode;
SELECT * FROM v_sales_total ORDER BY transno LIMIT 5;
-- Data check: sales with a line that has no price on the sale date (expect 0 rows)
SELECT transno, salesdate, unpriced_lines FROM v_sales_total WHERE unpriced_lines > 0;
