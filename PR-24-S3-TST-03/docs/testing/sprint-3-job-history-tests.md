# Sprint 3 Job History Tests: Effective Date & Salary (S3-TST-03)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3 (HR Core & Compensation)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. Job History, Effective Date & Salary Progression Test Cases

| Test ID | Scenario | Preconditions | Test Steps | Expected Result | Status |
|---|---|---|---|---|---|
| TC-S3-JH-01 | View chronological job history timeline | Employee has >= 2 job history entries | 1. Open Employee Profile -> **Job History** tab.<br>2. Inspect order of entries (`effective_date`, `end_date`, `job_title`, `department`, `salary`). | Entries are ordered descending by `effective_date`; current active role shows `end_date = Present / NULL`. | Pass |
| TC-S3-JH-02 | Add promotion / salary adjustment with new effective date | Employee active on `2026-01-15` at `50,000` | 1. Click **Add Job / Salary Change**.<br>2. Select new `job_id`, set `salary = 62000`, `effective_date = 2026-06-01`, `reason = Annual Promotion`.<br>3. Submit. | New active record created with `effective_date = 2026-06-01`; previous record automatically closes with `end_date = 2026-05-31`. | Pass |
| TC-S3-JH-03 | Reject overlapping or duplicate `effective_date` | Job history entry already exists for `2026-06-01` | 1. Attempt to add another job history entry for the same employee with `effective_date = 2026-06-01` or earlier than current active `effective_date`. | API rejects with `400 Bad Request` (`Effective date conflicts with existing job history interval`). | Fail (See S3-TST-06) |
| TC-S3-JH-04 | Reject negative or zero salary (`salary <= 0`) | On **Add Job History** modal | 1. Enter `salary = 0` or `salary = -1500`.<br>2. Submit form. | Validation rejects non-positive salary before database insert. | Pass |
| TC-S3-JH-05 | Salary band warning / check against Job `min_salary`–`max_salary` | Job `QA-02` has range `45,000 – 75,000` | 1. Assign employee to `QA-02` with `salary = 30000` or `95000`. | System enforces or flags out-of-band salary per job grade rules. | Pass |
| TC-S3-JH-06 | Historical salary immutability during current record edit | Employee has closed past job record (`2026-01-15` to `2026-05-31`) | 1. Update current active salary (`2026-06-01`).<br>2. Re-check historical entry (`2026-01-15`). | Past record's `salary` (`50,000`) and `effective_date` remain completely unchanged. | Pass |
| TC-S3-JH-07 | Current employee summary reflects latest effective salary | Latest job history entry has `salary = 62000` | 1. Return to **Employees** directory and profile header. | Header displays current job title and `62,000` salary matching the latest active `effective_date`. | Pass |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
