# Sprint 2 Test Cases: Product & Price History Module

**Task:** S2-TST-02 – Test cases: Product and Price History module
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 2
**Environment:** Windows, Chrome, `http://localhost:8000/html/products.html`, `HopeErd-main`

## 1. Test Cases

| ID | Test | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| PROD-01 | Open Product list | Sign in as Admin, open `products.html`. | Product catalogue loads with current prices and search/filter controls. | `[Checked]` Active products (`P-001`..`P-003`) load; `P-004` (inactive) hidden by default. | Pass |
| PROD-02 | Search product | Search by product name, code, or SKU. | Matching products returned. | `[Checked]` Live search filters matching rows. | Pass |
| PROD-03 | Create valid product | Click `+ Add Product`, fill Description, Code, Category, Unit, save. | Product saved and shown in list; product with no price shows `—`. | `[Checked]` Product saved; current price displays `—` until a price is added. | Pass |
| PROD-04 | Edit product | Click `Edit` on `P-001`, change description, save. | Updated description persists. | `[Checked]` Saved and reflected in list. | Pass |
| PROD-11 | Unit options match DB check (`unit_ck`) | Inspect Unit dropdown options on Product form. | Only DB-valid units (`pc`, `ea`, `mtr`, `pkg`, `ltr`). | `[Checked]` Form uses `['pcs', 'can', 'pair', 'meter']`, which violate DB `unit_ck`. | **Fail** |
| PROD-14 | Database column length (`description` VARCHAR(30)) | Enter a 35-character product description and save. | Blocked/truncated at 30 characters. | `[Checked]` Saved 35 characters with no warning. | **Fail** |
| PRICE-01 | View price history | Open a product with prices (`P-001`). | Price history table displays effective dates and unit prices sorted by date. | `[Checked]` Price history rows render sorted by effective date. | Pass |
| PRICE-02 | Add new price with effective date | Click `Add Price`, enter future/current effective date and positive unit price, save. | Price added to history; current price updates if effective date `<= today`. | `[Checked]` Price added and current price recalculates properly. | Pass |
| PRICE-03 | Edit existing price | Click `Edit` on a price history row, update amount, save. | Updated price saved in history. | `[Checked]` Price updated. | Pass |
| PRICE-09 | Delete price history entry | Check action buttons on each price history row (`S2-DEV-07`: *"Add, edit and delete a price"*). | Both `Edit` and `Delete` buttons available on each price row. | `[Checked]` Only `['Edit']` button exists; no Delete price control is implemented. | **Fail** |
| PRICE-13 | Two-decimal currency precision | Enter `12.345` as unit price and save. | Rounded/validated to 2 decimal places (`NUMERIC(10,2)`). | `[Checked]` Stored raw `12.345` in state while displaying `$12.35`. | **Fail** |

## 2. Summary of Results

| Result | Count |
|---|---|
| Pass | 7 |
| Fail | 4 |
| **Total** | **11** |
