-- S4-DBA-02  Payment balance view
-- Run AFTER S4-DBA-01. Safe to run twice.
--
-- balance = sale total - active payments  (Student Guide section 4.2)
-- Soft-deleted payments do not count. A negative balance means the sale is overpaid.

CREATE OR REPLACE VIEW v_payment_balance AS
SELECT t.transno, t.salesdate, t.custno, t.custname,
       t.total_amount,
       coalesce(p.paid, 0)::NUMERIC(14,2)                    AS paid_amount,
       (t.total_amount - coalesce(p.paid, 0))::NUMERIC(14,2) AS balance,
       CASE
         WHEN t.unpriced_lines > 0                 THEN 'Check price'
         WHEN coalesce(p.paid, 0) > t.total_amount THEN 'Overpaid'
         WHEN t.total_amount = 0                   THEN 'No amount'
         WHEN coalesce(p.paid, 0) = t.total_amount THEN 'Paid'
         WHEN coalesce(p.paid, 0) = 0              THEN 'Unpaid'
         ELSE 'Partial'
       END AS payment_status