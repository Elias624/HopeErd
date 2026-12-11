# Sprint 4 Test Cases: Sales Transactions & Price-As-Of-Date (S4-TST-01)

**Tester:** Cassandra Garbosa  
**Sprint:** Sprint 4  
**Module:** Sales (`html/sales.html`, `js/sales.js`, `db/sprint-4/S4-DBA-01_sales_totals.sql`)  
**Target Environment:** `http://localhost:8000` (HopeErd)  
**Date:** December 11, 2026  

---

## 1. Test Cases

| TC ID | Scenario | Preconditions | Steps | Expected Result | Status |
|---|---|---|---|---|---|
| **SAL-01** | Search & filter sales list | Logged in with Sales access; `SALES_SEED` or active sales present | 1. Open `html/sales.html`.<br>2. Enter transaction no., customer, or salesperson in `#q`.<br>3. Filter by `#fSaleStatus` (`Active`, `Deleted`, `All`). | Matching rows filter live; `#countText` updates and `#clear` resets the filter. | **Pass** |
| **SAL-02** | Create New Sale header with auto-number | Logged in with `SALE_ADD` right | 1. Click `+ New Sale` (`#newSaleLink`).<br>2. Leave `#fNo` disabled.<br>3. Select valid Sale date (`#fDate`), active Customer (`#fCustomer`), and active Salesperson (`#fEmployee`).<br>4. Add line item and save. | Transaction number auto-generates sequentially (`TR000001+`); inactive customers and separated employees are excluded from dropdowns. | **Pass** |
| **SAL-03** | Auto-fill unit price from price history as of sale date | Product has historical price tiers (`PRODUCT_SEED` / `price_as_of`) | 1. Select a product on a sale line.<br>2. Change `#fDate` across effective price dates (e.g., `2025-06-01` vs `2026-02-01`). | `[data-unit-price]` and `[data-line-total]` recalculate using `productPriceAsOf(code, date)`. | **Pass** |
| **SAL-04** | Missing price on sale date validation | Product has no price effective on chosen `#fDate` | 1. Set `#fDate` earlier than the product's first effective price date.<br>2. Attempt to save sale. | Inline hint displays `No price effective on <date>` and save is blocked until resolved. | **Pass** |
| **SAL-05** | Sale line item add, edit, duplicate check & delete | Logged in with `SALEDET_ADD` / `SALEDET_EDIT` / `SALEDET_DELETE` | 1. Click `+ Add item` (`#addLine`).<br>2. Attempt duplicate product code on two lines.<br>3. Edit quantity and remove a line. | Duplicate product lines are flagged; line total and `v_sales_total` sum update cleanly. | **Pass** |
| **SAL-06** | Block sale delete when active details or payments exist | Sale has active line items or payments (`S4-DBA-05` / `confirmSaleStatusChange`) | 1. Click Delete on a sale that still has active lines or payments. | Deletion is blocked with message requiring active sale details and payments to be deleted first. | **Pass** |
| **SAL-07** | Role & permission enforcement (`SALE_*`, `SALEDET_*`) | User logged in without `SALE_ADD` or `SALE_EDIT` | 1. Open `html/sales.html` as restricted user. | `+ New Sale` and mutating actions are hidden/blocked according to user rights. | **Pass** |

---

## 2. Localhost Verification Sign-Off

* Verified `http://localhost:8000/html/sales.html`, `js/sales.js`, and `css/sales.css` load with HTTP 200 and zero console errors.
* Confirmed deep-link regression route `http://localhost:8000/html/departments.html#view/D-001` loads cleanly alongside Sprint 4 sales screens.
