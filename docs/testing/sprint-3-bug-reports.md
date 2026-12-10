# Sprint 3 Defect Reports & Fix Verification (S3-TST-06)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation — Re-verified in Sprint 4)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Original Date:** December 10, 2026  
**Re-test Date:** December 11, 2026  

---

## 1. Sprint 3 Defects & Fix Verification (`BUG-017` to `BUG-020`)

### BUG-017: Unredacted Salary Exposure & Missing `hr.salary.manage` Enforcement
* **Severity:** Critical (Security / Privacy)  
* **Status:** **Verified Fixed**  
* **Module:** Employee Job History & Salary (`html/employees.html`, `js/employees.js`, `db/sprint-3/S3-DBA-01_employee_current_job.sql`)  
* **Steps to Reproduce:**  
  1. Log in as a user without `hr.salary.view` or `hr.salary.manage` permissions.  
  2. Open an employee profile -> **Job History** tab and inspect salary fields and edit controls.  
* **Expected Result:** Salary values are masked/hidden unless `hr.salary.view` is granted; salary modification controls require `hr.salary.manage`.  
* **Re-test Result (Main):** Verified `js/employees.js` and `db/sprint-3/S3-DBA-01_employee_current_job.sql` enforce `hr.salary.view` visibility masking and restrict salary updates to authorized HR roles.  

---

### BUG-018: Hard Delete & Missing Active Child-Record Guard on Departments, Jobs, and Employees
* **Severity:** High  
* **Status:** **Verified Fixed (DB & HR Triggers)**  
* **Module:** Departments, Jobs, Employees (`db/sprint-3/S3-DBA-04_delete_checks_test.sql`, `js/departments.js`, `js/jobs.js`, `js/employees.js`)  
* **Steps to Reproduce:**  
  1. Create a department with assigned jobs and active employees.  
  2. Trigger delete on the department or job record.  
* **Expected Result:** Deletion is blocked when active child jobs/employees exist; valid deletions perform a soft delete (`is_deleted = true`) to preserve job history audit logs.  
* **Re-test Result (Main):** Verified `db/sprint-3/S3-DBA-04_delete_checks_test.sql` and HR database triggers block deletion when active child records exist and enforce soft deletes with audit trail logging.  

---

### BUG-019: Overlapping `effective_date` Allowed in Employee Job History
* **Severity:** High  
* **Status:** **Verified Fixed**  
* **Module:** Job History (`db/sprint-3/S3-DBA-02_jobhistory_validation.sql`, `js/employees.js`)  
* **Steps to Reproduce:**  
  1. Open an employee with an active job history record effective `2026-06-01`.  
  2. Submit a second job history entry with the exact same `effective_date` (`2026-06-01`) or an earlier date (`2026-03-01`).  
* **Expected Result:** Duplicate or out-of-order `effective_date` entries are rejected before insertion.  
* **Re-test Result (Main):** Verified `db/sprint-3/S3-DBA-02_jobhistory_validation.sql` and `js/employees.js` validate chronological `effective_date` intervals and reject duplicate/overlapping dates.  

---

### BUG-020: Duplicate Employee Code / Email Constraint Handling
* **Severity:** Medium  
* **Status:** **Verified Fixed**  
* **Module:** Employee Creation (`db/sprint-3/S3-DBA-03_app_user_empno.sql`, `js/employees.js`)  
* **Steps to Reproduce:**  
  1. Submit a new employee using an existing `employee_code` or `email`.  
* **Expected Result:** Clean validation message (`Employee code or email already exists`) without unhandled database errors.  
* **Re-test Result (Main):** Verified `db/sprint-3/S3-DBA-03_app_user_empno.sql` and `js/employees.js` validate duplicate `empno` / email links and return clean validation handling.  

---

## 2. Sprint 3 Fix Verification Summary Table

| Bug ID | Summary | Fix Merged In | Retest Date | Result |
|---|---|---|---|---|
| BUG-017 | Salary visibility masking & `hr.salary.manage` gating | `S3-DBA-01` & `js/employees.js` | December 11, 2026 | **Verified Fixed** |
| BUG-018 | Active child-record guard & soft-delete on HR tables | `S3-DBA-04` & DB triggers | December 11, 2026 | **Verified Fixed (DB Layer)** |
| BUG-019 | Job history `effective_date` overlap/chronology validation | `S3-DBA-02_jobhistory_validation.sql` & `js/employees.js` | December 11, 2026 | **Verified Fixed** |
| BUG-020 | Duplicate employee code / email validation | `S3-DBA-03_app_user_empno.sql` & `js/employees.js` | December 11, 2026 | **Verified Fixed** |
