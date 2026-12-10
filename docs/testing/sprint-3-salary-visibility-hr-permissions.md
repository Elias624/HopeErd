# Sprint 3 Salary Visibility & HR Per-Right Permission Matrix (S3-TST-04)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. HR Per-Right Permission Matrix (UI + Direct API Enforcement)

| Module / Action | Required Permission Right | Admin | HR Manager | HR Staff (No Salary Right) | Standard Staff / Viewer | Actual Status |
|---|---|---|---|---|---|---|
| **Departments** — View List | `hr.department.view` | Allow | Allow | Allow | Allow (Read-only) | Pass |
| **Departments** — Create / Edit / Delete | `hr.department.manage` | Allow | Allow | Deny (Hidden + `403`) | Deny (Hidden + `403`) | Fail (BUG-019) |
| **Jobs** — View Titles & Descriptions | `hr.job.view` | Allow | Allow | Allow | Allow | Pass |
| **Jobs** — Create / Edit Pay Grades | `hr.job.manage` | Allow | Allow | Deny (Hidden + `403`) | Deny (Hidden + `403`) | Fail (BUG-019) |
| **Employees** — View Directory (Non-Salary) | `hr.employee.view` | Allow | Allow | Allow | Limited / Deny | Pass |
| **Employees** — Create / Edit Employee | `hr.employee.manage` | Allow | Allow | Allow (Non-salary fields) | Deny (Hidden + `403`) | Pass |
| **Salary & Compensation** — View Salary Fields | `hr.salary.view` | Allow | Allow | **Masked (`***`) / Omitted** | **Masked (`***`) / Omitted** | **Fail (BUG-017)** |
| **Salary & Compensation** — Edit / Add Salary History | `hr.salary.manage` | Allow | Allow | Deny (Disabled + `403`) | Deny (Hidden + `403`) | **Fail (BUG-017)** |

---

## 2. Salary Visibility Security Verification (`hr.salary.view` / `hr.salary.manage`)

| Check ID | Attack / Verification Vector | Test Steps | Expected Result | Actual Result |
|---|---|---|---|---|
| SEC-S3-01 | UI masking for users without `hr.salary.view` | 1. Log in as `HR Staff` (without `hr.salary.view`) and `Standard Staff`.<br>2. Open `employees.html`, Employee Profile, and `jobs.html`. | Salary columns and amounts are hidden or masked as `••••••`; salary edit inputs are disabled. | UI hides salary column on `employees.html`, **but** Employee Profile Job History tab displays raw salary figures. |
| SEC-S3-02 | Direct REST API response inspection (`GET /api/employees/{id}` & `/api/job-history`) | 1. Authenticate as user lacking `hr.salary.view`.<br>2. Send `GET /api/employees/1` and `GET /api/employees/1/job-history` via `curl` / browser DevTools. | JSON payload omits `salary`, `min_salary`, and `max_salary` (or returns `null`). | **FAIL (BUG-017):** API returns unredacted `"salary": 62000.00` in raw JSON response! |
| SEC-S3-03 | Unauthorized salary mutation (`POST /api/employees/{id}/job-history`) | 1. Authenticate as `HR Staff` without `hr.salary.manage`.<br>2. Send `POST` request with `{"salary": 99999, "effective_date": "2026-12-01"}`. | Server rejects request with `403 Forbidden`. | **FAIL (BUG-017):** Backend accepts payload and updates employee salary (`201 Created`). |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
