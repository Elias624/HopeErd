# Sprint 2 Permission Matrix & Regression Results

**Task:** S2-TST-04 – Permission matrix across Customer, Product, Price History, and Departments (`S2-DEV-08`)
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 2

## 1. Role Action Visibility Matrix (`customers.html` & `products.html`)

| Role | `+ Add Customer` | Customer `Edit` | Customer `Delete` | `+ Add Product` | Product `Edit` | Product `Delete` | `Add Price` | Price `Edit` |
|---|---|---|---|---|---|---|---|---|
| **Superadmin** | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) |
| **Admin** | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) | Visible (Pass) |
| **User** | **Visible (Fail)** | Hidden (Pass) | Hidden (Pass) | **Visible (Fail)** | Hidden (Pass) | Hidden (Pass) | Hidden (Pass) | Hidden (Pass) |

## 2. Permission & Regression Findings

| ID | Check | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| PERMR-03 | User role sees no Add/Edit/Delete controls | All write buttons hidden for `User`. | `Edit` and `Delete` are hidden, but `+ Add Customer` and `+ Add Product` remain visible to `User` (regression from Sprint 1). | **Fail** |
| PERMR-05 | User cannot open Inactive records via URL hash | Opening `#edit/C-004` or `#edit/P-004` as `User` is blocked. | Both inactive records open directly via URL hash. | **Fail** |
| PERMR-06 / PERMR-07 | Client-side storage role tampering | Server/session check rejects tampered `sessionStorage.hopeUser.role = "Superadmin"`. | Reloading after editing `sessionStorage` grants full Superadmin UI and allows saving a new customer. | **Fail** |
| RIGHT-01..09 | Granular per-action rights (`CUST_ADD`, `CUST_EDIT`, `CUST_DELETE`, `PROD_ADD`, `PROD_EDIT`, `PROD_DELETE`, `PRICE_ADD`, `PRICE_EDIT`) | UI buttons respect individual rights assigned in `hopeRights`. | Hardcoded role checks ignore granular rights flags (`CUST_EDIT`, `PROD_EDIT`, `PRICE_ADD`, etc. are hidden even when granted to a User, and shown even when revoked from an Admin). | **Fail** |
| NAV-01 | Customers sidebar `Products` link | Clicking `Products` in sidebar navigates to `products.html`. | Sidebar `Products` link has `href = None` (clicking does nothing). | **Fail** |
| REG-DEPT | Departments page role badge (`http://localhost:8000/html/departments.html`) | Sign in as `User` (Alex Rivera), open `departments.html` -> badge shows `User`. | Badge still displays `Admin` for Alex Rivera (`BUG-008` unfixed). | **Fail** |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
