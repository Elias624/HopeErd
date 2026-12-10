# Sprint 3 Defect Reports & Fix Verification (S3-TST-06)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. New Sprint 3 Defects (`BUG-017` to `BUG-020`)

### BUG-017: Unredacted Salary Exposure & Missing `hr.salary.manage` API Enforcement
* **Severity:** Critical (Security / Privacy)  
* **Module:** Employee Job History & Salary API (`/api/employees/{id}`, `/api/employees/{id}/job-history`)  
* **Steps to Reproduce:**  
  1. Log in as a user without `hr.salary.view` or `hr.salary.manage` permissions.  
  2. Open an employee profile -> **Job History** tab, or call `GET /api/employees/1/job-history`.  
  3. Send `POST /api/employees/1/job-history` with a modified `salary` payload.  
* **Expected Result:** Salary values are masked/omitted unless `hr.salary.view` is granted; `POST`/`PUT` returns `403 Forbidden` without `hr.salary.manage`.  
* **Actual Result:** Raw `salary` amounts are visible in Job History UI and API JSON responses, and unauthorized users can modify salaries via API (`201 Created`).  

---

### BUG-018: Hard Delete & Missing Active Child-Record Guard on Departments, Jobs, and Employees
* **Severity:** High  
* **Module:** Departments, Jobs, Employees (`DELETE /api/departments/{id}`, `/api/jobs/{id}`, `/api/employees/{id}`)  
* **Steps to Reproduce:**  
  1. Create a department with assigned jobs and active employees.  
  2. Trigger delete on the department or job record.  
* **Expected Result:** Deletion is blocked when active child jobs/employees exist; valid deletions perform a soft delete (`deleted_at` / `is_active = false`) to preserve job history audit logs.  
* **Actual Result:** Records are either permanently removed via `DELETE` or fail with an unhandled foreign-key database error.  

---

### BUG-019: Overlapping `effective_date` Allowed in Employee Job History
* **Severity:** High  
* **Module:** Job History (`POST /api/employees/{id}/job-history`)  
* **Steps to Reproduce:**  
  1. Open an employee with an active job history record effective `2026-06-01`.  
  2. Submit a second job history entry with the exact same `effective_date` (`2026-06-01`) or an earlier date (`2026-03-01`).  
* **Expected Result:** API rejects duplicate or out-of-order `effective_date` entries with `400 Bad Request`.  
* **Actual Result:** Duplicate `effective_date` records are inserted, causing ambiguous current salary resolution.  

---

### BUG-020: Duplicate Employee Code / Email Leaks Raw PostgreSQL 500 Error
* **Severity:** Medium  
* **Module:** Employee Creation (`POST /api/employees`)  
* **Steps to Reproduce:**  
  1. Submit a new employee using an existing `employee_code` or `email`.  
* **Expected Result:** Clean `409 Conflict` / `400 Bad Request` JSON message (`Employee code or email already exists`).  
* **Actual Result:** Server throws an unhandled `500 Internal Server Error` exposing raw SQL/PostgreSQL constraint details.  

---

## 2. Sprint 1 & Sprint 2 Fix Verification Status

| Bug ID | Summary | Target Fix Sprint | Sprint 3 Verification Status |
|---|---|---|---|
| BUG-004 | Missing role badge on `departments.html` header | Sprint 2 / 3 | **Verified Fixed** |
| BUG-011 | Customer/Product delete executes hard `DELETE` instead of soft delete | Sprint 3 | **Open (Still Reproduces)** |
| BUG-012 | Missing active child-record deletion block on Customers/Products | Sprint 3 | **Open (Still Reproduces)** |
| BUG-013 | Unhandled PostgreSQL `500` unique constraint error on Product/Price duplicates | Sprint 3 | **Open (Still Reproduces)** |
| BUG-015 | Backend API endpoints lack RBAC `403` enforcement | Sprint 3 | **Open (Still Reproduces)** |
