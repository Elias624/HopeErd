-- S4-DBA-05  Verify delete rules for sales with details or payments
-- Run AFTER the migrations. Safe to run twice.
--
-- Part 1 closes a gap: trg_check_children stops a sale being deleted while it has
-- active lines or payments, but nothing stopped a line or payment being added (or
-- restored) under a sale that is already deleted.
-- Part 2 tests the rules. Every line should say PASS. Test data is rolled back.

-- 1. No active line or payment under a deleted sale
CREATE OR REPLACE FUNCTION trg_check_sale_active() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT NEW.is_deleted
       AND EXISTS (SELECT 1 FROM sales WHERE transno = NEW.transno AND is_deleted) THEN
        RAISE EXCEPTION 'Sale % is deleted. Restore it before adding or restoring a %.',
                        NEW.transno, TG_TABLE_NAME;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS salesdetail_biu_sale_active ON salesdetail;
CREATE TRIGGER salesdetail_biu_sale_active BEFORE INSERT OR UPDATE ON salesdetail
    FOR EACH ROW EXECUTE FUNCTION trg_check_sale_active();

DROP TRIGGER IF EXISTS payment_biu_sale_active ON payment;
CREATE TRIGGER payment_biu_sale_active BEFORE INSERT OR UPDATE ON payment
    FOR EACH ROW EXECUTE FUNCTION trg_check_sale_active();

-- 2. Tests
BEGIN;
DO $$
DECLARE
    v_cust TEXT; v_emp TEXT; v_prod TEXT; v_stamp TEXT; v_tbl TEXT;
    c_tr CONSTANT TEXT := 'TRZZ0001';

BEGIN
    SELECT custno   INTO v_cust FROM customer WHERE NOT is_deleted ORDER BY custno   LIMIT 1;
    SELECT empno    INTO v_emp  FROM employee WHERE NOT is_deleted ORDER BY empno    LIMIT 1;
    SELECT prodcode INTO v_prod FROM product  WHERE NOT is_deleted ORDER BY prodcode LIMIT 1;

    INSERT INTO sales (transno, salesdate, custno, empno)  VALUES (c_tr, current_date, v_cust, v_emp);
    INSERT INTO salesdetail (transno, prodcode, quantity)  VALUES (c_tr, v_prod, 1);
    INSERT INTO payment (orno, paydate, amount, transno)   VALUES ('ORZZ0001', current_date, 1, c_tr);

    -- 1. details + payment
    BEGIN
        UPDATE sales SET is_deleted = true WHERE transno = c_tr;
        RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: sale with details and payment';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'PASS 1: sale with details and payment blocked';
    END;

    -- 2. payment only
    UPDATE salesdetail SET is_deleted = true WHERE transno = c_tr;
    BEGIN
        UPDATE sales SET is_deleted = true WHERE transno = c_tr;
        RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: sale with a payment';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'PASS 2: sale with only a payment blocked';
    END;

    -- 3. details only
    UPDATE salesdetail SET is_deleted = false WHERE transno = c_tr;
    UPDATE payment     SET is_deleted = true  WHERE transno = c_tr;
    BEGIN
        UPDATE sales SET is_deleted = true WHERE transno = c_tr;
        RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: sale with a detail line';
    EXCEPTION WHEN raise_exception THEN
        RAISE NOTICE 'PASS 3: sale with only a detail line blocked';
    END;

    -- 4. no active children: soft delete works
    UPDATE salesdetail SET is_deleted = true WHERE transno = c_tr;
    UPDATE sales       SET is_deleted = true WHERE transno = c_tr;
    SELECT stamp INTO v_stamp FROM sales WHERE transno = c_tr;
    IF v_stamp NOT LIKE 'DELETE %' THEN
        RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='bad stamp: ' || v_stamp;
    END IF;
    RAISE NOTICE 'PASS 4: sale with no active lines or payments soft-deleted';

    -- 5. children of a deleted sale cannot come back
    FOREACH v_tbl IN ARRAY ARRAY['salesdetail', 'payment'] LOOP
        BEGIN
            EXECUTE format('UPDATE %I SET is_deleted = false WHERE transno = %L', v_tbl, c_tr);
            RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: restore on ' || v_tbl;
        EXCEPTION WHEN raise_exception THEN
            RAISE NOTICE 'PASS 5: % restore blocked while the sale is deleted', v_tbl;
        END;
    END LOOP;

    -- 6. restore the sale first, then its children
    UPDATE sales       SET is_deleted = false WHERE transno = c_tr;
    UPDATE salesdetail SET is_deleted = false WHERE transno = c_tr;
    UPDATE payment     SET is_deleted = false WHERE transno = c_tr;
    RAISE NOTICE 'PASS 6: sale, line and payment restored';

    -- 7. hard delete is blocked on all three tables
    FOREACH v_tbl IN ARRAY ARRAY['payment', 'salesdetail', 'sales'] LOOP
        BEGIN
            EXECUTE format('DELETE FROM %I WHERE transno = %L', v_tbl, c_tr);
            RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: hard delete on ' || v_tbl;
        EXCEPTION WHEN raise_exception THEN
            RAISE NOTICE 'PASS 7: hard delete blocked on %', v_tbl;
        END;
    END LOOP;
END $$;
ROLLBACK;
