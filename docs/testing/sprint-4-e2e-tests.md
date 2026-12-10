# Sprint 4 End-to-End Integration Test Suite (S4-TST-04)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 4  
**Scope:** Cross-Module E2E Flow (Auth → Approval → Rights → Sales → Payment → Reports → Audit Log)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 11, 2026  

---

## 1. End-to-End Scenario Steps

| Step | Module | Action Performed | Expected Outcome | Result |
|---|---|---|---|---|
| **E2E-01** | Auth (`html/index.html`) | Register a new staff account and attempt sign-in before approval. | Account is created in `Pending` state; sign-in is blocked until Superadmin approval. | **Pass** |
| **E2E-02** | User Management (`html/index.html`) | Sign in as Superadmin, approve the new account, and assign `SALE_ADD`, `SALE_EDIT`, `SALEDET_VIEW`, `SALEDET_ADD`, and `RPT_*` rights. | User status changes to `Active` and granted permission codes persist in session/user profile. | **Pass** |
| **E2E-03** | Master Data (`customers.html`, `products.html`, `departments.html`) | Verify active customer (`C-001`), active product with effective price (`PROD_SEED`), and active salesperson exist. | Master records are selectable; `http://localhost:8000/html/departments.html#view/D-001` loads department details cleanly. | **Pass** |
| **E2E-04** | Sales (`html/sales.html`) | Sign in as the approved user, create a new sale (`TR000001+`), add line items, and verify price-as-of-date calculation. | Sale saves with accurate line totals, header total, and `ADD` audit entry (`HopeAudit`). | **Pass** |
| **E2E-05** | Payments (`html/sales.html#payment/...`) | Record a partial payment (`OR000001+`), verify Customer Balances tab, then record the remaining balance. | Partial and full balances recalculate accurately (`Paid` status at `$0.00` balance) and log `payment` audit entries. | **Pass** |
| **E2E-06** | Reports & Audit Log (`html/audit-log.html`) | Run report queries (`S4-DBA-03`) and inspect `html/audit-log.html` as Superadmin filtered by table/action/date. | Report outputs reflect the new sale and payment; `audit-log.html` displays the `ADD`/`EDIT` trail with Asia/Manila timestamps and restricts non-Superadmin access. | **Pass** |

---

## 2. Localhost Verification Sign-Off

* Executed E2E verification across `http://localhost:8000/html/index.html`, `http://localhost:8000/html/sales.html`, `http://localhost:8000/html/audit-log.html`, and `http://localhost:8000/html/departments.html#view/D-001`.
