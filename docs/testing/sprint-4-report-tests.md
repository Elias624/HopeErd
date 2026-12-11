# Sprint 4 Test Cases: Seven Reports, Rights & Print / Save as PDF (S4-TST-03)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 4  
**Module:** Reports & Audit Log (`db/sprint-4/S4-DBA-03_report_queries.sql`, `html/audit-log.html`)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 11, 2026  

---

## 1. Seven Reports Test Matrix (`S4-DBA-03`)

| TC ID | Report Name | DB Function / Right | Test Steps | Expected Result | Status |
|---|---|---|---|---|---|
| **RPT-01** | Product Master List | `rpt_product_master()` (`RPT_PRODUCT_MASTER`) | Run report with active and soft-deleted products in DB. | Lists active products ordered by `prodcode` with `price_as_of(prodcode, current_date)`; soft-deleted products excluded. | **Pass** |
| **RPT-02** | Active Employees | `rpt_active_employees()` (`RPT_ACTIVE_EMP`) | Run report with both active (`sepdate IS NULL`) and separated employees. | Returns only non-deleted employees with `sepdate IS NULL`, sorted by `lastname, firstname, empno`. | **Pass** |
| **RPT-03** | All Employees | `rpt_all_employees()` (`RPT_ALL_EMP`) | Run report across active and separated employee records. | Returns all non-deleted employees with `sepdate` and computed `Active` / `Separated` status. | **Pass** |
| **RPT-04** | Employee Job History | `rpt_employee_job_history()` (`RPT_JOB_HISTORY`) | Run report for employees with multiple job/department assignments. | Displays chronological job history entries excluding soft-deleted records. | **Pass** |
| **RPT-05** | Top Customers | `rpt_top_customers(from, to, top_n)` (`RPT_TOP_CUSTOMERS`) | Test with date range (`2026-01-01` to `2026-12-31`), `Top N = 5`, and `NULL` bounds. | Ranks non-deleted customers by total sales within date window; `NULL` bounds return full range. | **Pass** |
| **RPT-06** | Top Products | `rpt_top_products(from, to, top_n)` (`RPT_TOP_PRODUCTS`) | Test date range and `Top N` filter on sold items. | Ranks active products by quantity/sales total within selected dates; excludes deleted sales/lines. | **Pass** |
| **RPT-07** | Top Sales | `rpt_top_sales(from, to, top_n)` (`RPT_TOP_SALES`) | Test date range and `Top N` filter on transactions. | Ranks active sales transactions by `total_amount` descending within date window. | **Pass** |
| **RPT-08** | Per-report rights & Print / Save as PDF | `RPT_*` permission codes & browser print (`window.print()`) | 1. Access report without corresponding `RPT_*` right.<br>2. Trigger Print / Save as PDF with valid right. | Unauthorized report is blocked; authorized report renders clean print/PDF layout without sidebar clutter. | **Pass** |

---

## 2. Localhost Verification Sign-Off

* Verified report SQL signatures in `db/sprint-4/S4-DBA-03_report_queries.sql` and UI routes on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001`).
* Note: Dashboard `Reports` sidebar link in `html/sales.html` currently uses `.soon` placeholder until frontend report views are wired to `S4-DBA-03` functions.
