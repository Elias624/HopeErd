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
