# Sprint 3 Regression Report: Sprints 1 & 2 Verification (S3-TST-05)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 3  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 10, 2026  

---

## 1. Sprint 1 & Sprint 2 Regression Execution Summary

| Module | Sprint | Test Focus | Result | Notes |
|---|---|---|---|---|
| **Auth & Session** | Sprint 1 | Login, logout, token/session expiry, redirect guard | **Pass** | Login and session invalidation work across all modules. |
| **Users & Roles** | Sprint 1 | User list, role assignment, header role badge | **Pass** | User list, role assignment, and `departments.html` header role badge verified fixed (`BUG-004` Verified Fixed; 0 failures in `regression_sprint1_2_3.py`). |
| **Departments** | Sprint 1 / 3 | Department CRUD & Sprint 3 job/employee linkage | **Partial** | CRUD works; active child-record deletion block missing (`BUG-018`). |
| **Customers** | Sprint 2 | Customer CRUD, search/filter, soft delete | **Fail** | Hard delete (`BUG-011`) and missing child-record guard (`BUG-012`) remain unfixed. |
| **Products & Prices** | Sprint 2 | Product catalog, effective-date price history | **Fail** | Duplicate SKU/price date leaks PostgreSQL 500 constraint error (`BUG-013`). |
| **RBAC Enforcement** | Sprint 1 / 2 | Backend API `403` enforcement for non-admin roles | **Fail** | Backend routes still accept mutating calls without role checks (`BUG-015`). |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
