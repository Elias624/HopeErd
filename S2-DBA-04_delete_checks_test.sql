-- S2-DBA-04  Verify child-record delete checks for customer and product
-- The rule lives in trg_check_children (HopeDB_audit.sql). This script only tests it.
-- Requires S2-DBA-05 demo rows (C0083, ZZ0001, ZZ0002). Run 05 first.
-- Output appears as NOTICE lines: every line should start with PASS.
-- If any check fails, the script aborts and nothing is kept.

DO $$
DECLARE
  v_stamp TEXT;
BEGIN
  -- 1. Customer WITH active sales must be blocked
  BEGIN
    UPDATE customer SET is_deleted = true WHERE custno = 'C0001';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='C0001 was deleted but has sales';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 1: customer with sales blocked -> %', SQLERRM;
  END;

  -- 2. Product WITH price history must be blocked
  BEGIN
    UPDATE product SET is_deleted = true WHERE prodcode = 'PF0002';
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='PF0002 was deleted but has prices';
  EXCEPTION WHEN raise_exception THEN
    RAISE NOTICE 'PASS 2: product with prices blocked -> %', SQLERRM;
  END;
