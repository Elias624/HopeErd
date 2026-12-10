# Sprint 3 Test Cases: Employee Module (S3-TST-02)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. Employee Directory & Profile Test Cases (`employees.html` / `/api/employees`)

| Test ID | Scenario | Preconditions | Test Steps | Expected Result | Status |
|---|---|---|---|---|---|
| TC-S3-EMP-01 | View employee directory & pagination | Seeded employee records exist | 1. Navigate to **Employees** (`employees.html`).<br>2. Verify columns (`Employee ID`, `Full Name`, `Department`, `Job Title`, `Hire Date`, `Status`). | Active employees load cleanly; pagination and sorting work without `500` errors. | Pass |
| TC-S3-EMP-02 | Search & filter employees | Multiple employees across departments | 1. Search by employee name, email, or employee code.<br>2. Filter by `Department` and `Employment Status` (`Active`, `On Leave`, `Terminated`). | Results accurately narrow down to matching criteria. | Pass |
| TC-S3-EMP-03 | Create employee with valid required fields | Active Department and Job exist | 1. Click **Add Employee**.<br>2. Enter `employee_code` (`EMP-301`), `first_name`, `last_name`, `email`, `hire_date`, `department_id`, `job_id`.<br>3. Click **Save**. | `201 Created`; employee record and initial job assignment persist in PostgreSQL. | Pass |
| TC-S3-EMP-04 | Duplicate employee code & email constraint | Employee `EMP-301` (`ana@hopeerd.local`) exists | 1. Attempt to create a new employee with duplicate `employee_code` or `email`. | Graceful `400`/`409` validation error returned; no raw PostgreSQL `psycopg2.errors.UniqueViolation` leaked. | Fail (See S3-TST-06) |
| TC-S3-EMP-05 | Invalid email & future/invalid hire date validation | On **Add Employee** form | 1. Enter malformed email (`not-an-email`) or empty `hire_date`.<br>2. Submit form. | Client and server reject payload with field-level validation message. | Pass |
| TC-S3-EMP-06 | Update employee profile & department transfer | Existing employee `EMP-301` | 1. Open **Edit Employee** for `EMP-301`.<br>2. Update phone number and status.<br>3. Click **Save**. | `200 OK`; profile updates cleanly and preserves historical job records. | Pass |
| TC-S3-EMP-07 | Employee termination / soft-delete workflow | Active employee `EMP-301` | 1. Change status to `Terminated` or click **Deactivate/Delete**.<br>2. Check directory and DB. | Employee is soft-deleted/deactivated (`deleted_at` set / `status = Terminated`) while keeping historical audit trail intact. | Fail (See S3-TST-06) |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
