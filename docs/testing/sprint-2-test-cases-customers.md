# Sprint 2 Test Cases: Customer Module

**Task:** S2-TST-01 – Test cases: Customer module (list, search/filter, create, edit, validation, soft delete, restore)
**Prepared by:** Cassandra Garbosa (Tester)
**Sprint:** Sprint 2
**Environment:** Windows, Chrome, `http://localhost:8000/html/customers.html`, `HopeErd-main`

## 1. Test Cases

| ID | Test | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| CUST-01 | Open Customer list | Sign in as Admin, open `customers.html`. | Active customer rows load with search and filter controls. | `[Checked]` Loads active customers (`C-001`..`C-003`, `C-005`) and hides inactive `C-004` by default. | Pass |
| CUST-02 | Search by customer name | Type `"Metro"` in search box. | Only matching customer rows remain. | `[Checked]` Filters rows immediately by name/number/contact. | Pass |
| CUST-03 | Filter by Status | Switch Status dropdown to `Inactive` then `All`. | Shows inactive customers (`C-004`) and all customers respectively. | `[Checked]` Status filter switches cleanly between Active, Inactive, and All. | Pass |
| CUST-04 | Create valid customer | Click `+ Add Customer`, fill valid Name, Address, Contact, and Payment Terms (`COD`), save. | New customer appears in list with auto-assigned ID. | `[Checked]` Saved to `hopeCustomers` and displayed in list. | Pass |
| CUST-05 | Edit existing customer | Click `Edit` on `C-002`, update contact/address, save. | Updated details persist in list. | `[Checked]` Changes saved and rendered. | Pass |
| CUST-17 | Required name validation | Leave Customer Name blank and submit. | Validation error `"Customer name is required."`, not saved. | `[Checked]` Blocked with inline validation message. | Pass |
| CUST-18 | Payment terms validation | Leave Payment Terms unselected (`Select...`) and submit. | Validation error; customer is not saved without payment terms. | `[Checked]` Customer saved with blank payment terms (no error). | **Fail** |
| CUST-19 | Phone format validation | Enter `abc-not-a-phone` in phone field and save. | Error rejecting non-phone input. | `[Checked]` Saved with no warning. | **Fail** |
| CUST-20 | Database column length (`custname` VARCHAR(20)) | Enter a 25-character customer name and save. | Warning/block at 20 characters to match `customer.custname VARCHAR(20)`. | `[Checked]` Saved 25 characters with no warning (will fail PostgreSQL `INSERT`). | **Fail** |
| CUST-29 | Payment terms match DB check (`pay_ck`) | Inspect `#fPay` dropdown options. | Only `COD`, `30D`, `45D` (matching DB `pay_ck` constraint). | `[Checked]` Form offers `['Net 15', 'Net 30', 'Net 45', 'COD']` which violates DB `pay_ck` (`VARCHAR(3)`). | **Fail** |

## 2. Summary of Results

| Result | Count |
|---|---|
| Pass | 6 |
| Fail | 4 |
| **Total** | **10** |
