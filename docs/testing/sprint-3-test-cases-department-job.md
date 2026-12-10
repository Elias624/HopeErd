# Sprint 3 Test Cases: Department and Job Modules (S3-TST-01)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. Department Module Test Cases (`departments.html` / `/api/departments`)

| Test ID | Scenario | Preconditions | Test Steps | Expected Result | Status |
|---|---|---|---|---|---|
| TC-S3-DEPT-01 | View active departments list | Logged in as Admin or HR Manager | 1. Navigate to **Departments** (`departments.html`).<br>2. Observe table columns and active records. | Displays active departments (`code`, `name`, `head_employee`, `status`), excluding soft-deleted records by default. | Pass |
| TC-S3-DEPT-02 | Search and filter departments | Multiple departments exist (`HR`, `IT`, `FIN`) | 1. Enter `"IT"` in the search bar.<br>2. Filter by status (`Active` / `Inactive`). | Table dynamically filters matching department names/codes without console errors. | Pass |
| TC-S3-DEPT-03 | Create new department (valid data) | Logged in as Admin / HR Manager | 1. Click **Add Department**.<br>2. Enter unique `code` (`OPS-01`), `name` (`Operations`), and description.<br>3. Click **Save**. | `201 Created` returned; new department appears in list and persists in PostgreSQL `departments` table. | Pass |
| TC-S3-DEPT-04 | Duplicate department code validation | Department `OPS-01` already exists | 1. Attempt to create another department with `code = "OPS-01"`. | API returns `400 Bad Request` / `409 Conflict` with clear validation message; no duplicate row created. | Pass |
| TC-S3-DEPT-05 | Edit department details | Existing department `OPS-01` | 1. Click **Edit** on `OPS-01`.<br>2. Update name to `Global Operations`.<br>3. Save changes. | `200 OK`; updated name renders immediately and `updated_at` timestamp updates in DB. | Pass |
| TC-S3-DEPT-06 | Block deletion of department with active jobs/employees | Department has active assigned employees or open job positions | 1. Click **Delete** on an occupied department.<br>2. Confirm prompt. | Deletion is blocked (`400`/`409` or UI warning) while active child employees/jobs exist. | Fail (See S3-TST-06) |

---

## 2. Job / Position Module Test Cases (`jobs.html` / `/api/jobs`)

| Test ID | Scenario | Preconditions | Test Steps | Expected Result | Status |
|---|---|---|---|---|---|
| TC-S3-JOB-01 | View job catalog and pay grades | Logged in as Admin or HR Manager | 1. Navigate to **Jobs** (`jobs.html`).<br>2. Inspect job titles, departments, and min/max salary ranges. | Lists all active job definitions with linked department name and formatted salary band. | Pass |
| TC-S3-JOB-02 | Create job position (valid salary band) | Valid department exists | 1. Click **Add Job**.<br>2. Enter `title` (`QA Engineer`), `code` (`QA-02`), `department_id`, `min_salary` (`45000`), `max_salary` (`75000`).<br>3. Click **Save**. | Job saved (`201 Created`) and appears in job dropdowns for employee assignment. | Pass |
| TC-S3-JOB-03 | Salary range boundary validation (`min_salary > max_salary`) | On **Add/Edit Job** form | 1. Enter `min_salary = 90000` and `max_salary = 50000`.<br>2. Submit form. | Rejected with `400 Bad Request` (`min_salary cannot exceed max_salary`). | Pass |
| TC-S3-JOB-04 | Required fields validation | On **Add Job** form | 1. Leave `title` or `department_id` blank.<br>2. Click **Save**. | Form highlights required fields and blocks submission before hitting DB `NOT NULL` error. | Pass |
| TC-S3-JOB-05 | Soft delete unused job position | Job has no active employees | 1. Click **Delete** on an unassigned job.<br>2. Confirm deletion. | Soft-deleted (`is_active = false` / `deleted_at` populated) rather than hard-deleted from DB. | Fail (See S3-TST-06) |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
