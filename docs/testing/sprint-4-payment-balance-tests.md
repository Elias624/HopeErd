# Sprint 4 Test Cases: Payments & Balance Views (S4-TST-02)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 4  
**Module:** Payments & Balances (`html/sales.html`, `js/sales.js`, `db/sprint-4/S4-DBA-02_payment_balance.sql`)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 11, 2026  

---

## 1. Test Cases

| TC ID | Scenario | Preconditions | Steps | Expected Result | Status |
|---|---|---|---|---|---|
| **PAY-01** | Record partial payment against transaction | Active sale with balance > 0; user has `SALE_EDIT` | 1. Click `Record payment` on a sale row.<br>2. Enter `#fPaymentDate` and partial `#fAmount` < balance.<br>3. Submit `#paymentForm`. | Auto-generates receipt `OR000001+`, appends row to `#paymentRows`, and reduces `#paymentBalance` (`total - paid`). | **Pass** |
| **PAY-02** | Record full payment & Paid status transition | Active sale with remaining balance | 1. Record payment equal to remaining `#paymentBalance`. | Balance reaches `$0.00`, `#savePayment` disables, and action button switches to `View payments` (`v_payment_balance` status = `Paid`). | **Pass** |
| **PAY-03** | Reject zero, negative, or overpayment amounts | Active sale in `#paymentView` | 1. Enter `0`, `-10`, or an amount greater than `#paymentBalance`.<br>2. Click `Save payment`. | Validation error blocks submission (`Payment cannot exceed the outstanding balance...`). | **Pass** |
| **PAY-04** | Block payments on deleted sales | Soft-deleted sale transaction | 1. Navigate directly to `#payment/<deleted_transno>`. | Redirects back to list view with toast: `Payments cannot be recorded on a deleted sale.` | **Pass** |
| **PAY-05** | Prevent reducing sale total below paid amount | Sale already has recorded payments | 1. Edit sale and reduce line quantities so new total < `paidCents`. | Save blocked with error: `Sale total cannot be less than payments already recorded.` | **Pass** |
| **PAY-06** | Customer balances aggregation & drill-down | Multiple sales/payments across customers | 1. Switch to `Customer balances` tab (`#customerBalancesTab`).<br>2. Search by customer name/no in `#customerBalanceQ`.<br>3. Expand customer transaction details. | Displays aggregated Sales total, Paid, and Balance per customer (`customerFinancials`) with per-transaction breakdown. | **Pass** |

---

## 2. Localhost Verification Sign-Off

* Verified payment view (`#payment/<transno>`) and `Customer balances` tab (`#customerBalancesView`) on `http://localhost:8000/html/sales.html`.
* Confirmed deep-link regression route `http://localhost:8000/html/departments.html#view/D-001` passes on `http://localhost:8000`.
