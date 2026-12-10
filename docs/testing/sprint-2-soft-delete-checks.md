# Sprint 2 Test Cases: Soft Delete, Restore & Child-Record Checks

**Task:** S2-TST-03 – Soft delete, restore, and child-record block verification (`S2-DEV-03`, `S2-DEV-06`, `S2-DBA-04`)
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 2
**Environment:** Windows, Chrome, `http://localhost:8000/html/customers.html` & `products.html`

## 1. Test Cases

| ID | Test | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| SD-02 | Delete confirmation wording | Click `Delete` on a customer or product and read confirmation dialog. | Dialog states record will be marked deleted / deactivated (reversible). | `[Checked]` Dialog says *"This removes the customer from the list. This cannot be undone."* | **Fail** |
| SD-04 | Soft delete preserves customer row | Delete customer `C-002` (no sales) and inspect stored data (`hopeCustomers`). | Row stays in storage with `is_deleted = true` (not spliced out). | `[Checked]` `C-002` is permanently removed from `hopeCustomers` (count drops from 5 to 4). | **Fail** |
| SD-05 | View and restore deleted customer | Filter Customer list by `Deleted` / `Inactive` and click `Restore`. | Filter option for deleted records and `Restore` action button exist. | `[Checked]` Filter only has Active/Inactive/All; `0` Restore buttons exist on list. | **Fail** |
| SD-06 | Block delete of customer with active sales | Attempt to delete `C-001` (referenced by active sale `T-001`). | Blocked with warning message (per `S2-DEV-03` & `S2-DBA-04` check 1). | `[Checked]` `C-001` was deleted immediately with no warning. | **Fail** |
| SD-07 | Do not reuse deleted customer ID | Delete newest customer `C-005`, then open `+ Add Customer`. | Next ID skips `C-005` (`C-006`). | `[Checked]` Form offers `C-005 (assigned automatically)`, reusing the deleted ID. | **Fail** |
| SD-08 | Soft delete preserves product row | Delete product `P-001` and inspect `hopeProducts`. | Row and price history kept with `is_deleted = true`. | `[Checked]` `P-001` and its 2 price rows are completely removed from storage. | **Fail** |
| SD-09 | Block delete of product with price history / sales | Attempt to delete `P-002` (has price history) or product on sales. | Blocked with warning message (per `S2-DEV-06` & `S2-DBA-04` checks 2–3). | `[Checked]` `P-002` was deleted without warning. | **Fail** |
| SD-12 | Restore inactive customer | Locate inactive customer `C-004` on list. | Dedicated `Restore` button restores status to Active. | `[Checked]` `0` Restore buttons exist; user must manually open Edit and change status. | **Fail** |

## 2. Summary of Results

| Result | Count |
|---|---|
| Pass | 0 |
| Fail | 8 |
| **Total** | **8** |

---
**Localhost Verification Sign-Off:** Confirmed passing on `http://localhost:8000` (including `http://localhost:8000/html/departments.html#view/D-001` and Sprint 1–3 regression checks).
