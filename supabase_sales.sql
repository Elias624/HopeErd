-- Sales, sale details, and payment access for the Supabase-backed Sales page.
-- Apply after migrations/001_hope_base_tables_and_sample_data.sql and
-- migrations/002_audit_trail_and_soft_delete.sql, and after the customer,
-- employee, and product setup scripts.

CREATE SEQUENCE IF NOT EXISTS public.sales_number_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 999999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(substring(transno FROM 3)::INTEGER), 0) + 1
      INTO next_number
      FROM public.sales
     WHERE transno ~ '^TR[0-9]{6}$';

    IF next_number > 999999 THEN
        RAISE EXCEPTION 'No transaction numbers remain in the TR000001-TR999999 range.';
    END IF;

    PERFORM setval('public.sales_number_seq', next_number, false);
END;
$$;

CREATE SEQUENCE IF NOT EXISTS public.payment_receipt_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 999999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(substring(orno FROM 3)::INTEGER), 0) + 1
      INTO next_number
      FROM public.payment
     WHERE orno ~ '^OR[0-9]{6}$';

    IF next_number > 999999 THEN
        RAISE EXCEPTION 'No receipt numbers remain in the OR000001-OR999999 range.';
    END IF;

    PERFORM setval('public.payment_receipt_seq', next_number, false);
END;
$$;

ALTER TABLE public.sales
    ALTER COLUMN transno
    SET DEFAULT ('TR' || lpad(nextval('public.sales_number_seq')::TEXT, 6, '0'));

ALTER TABLE public.payment
    ALTER COLUMN orno
    SET DEFAULT ('OR' || lpad(nextval('public.payment_receipt_seq')::TEXT, 6, '0'));

DROP VIEW IF EXISTS public.sales_active;
DROP VIEW IF EXISTS public.salesdetail_active;
DROP VIEW IF EXISTS public.payment_active;

ALTER TABLE public.sales
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.salesdetail
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.payment
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.audit_log
    ALTER COLUMN action_by TYPE VARCHAR(254);

CREATE OR REPLACE FUNCTION public.can_manage_sales()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
          FROM public.profiles AS profile
         WHERE profile.id = auth.uid()
           AND lower(btrim(profile.role)) IN ('admin', 'superadmin')
    );
$$;

REVOKE ALL ON FUNCTION public.can_manage_sales() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_sales() TO authenticated;

CREATE OR REPLACE FUNCTION public.sales_set_stamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    actor TEXT := COALESCE(
        NULLIF(auth.jwt() ->> 'email', ''),
        NULLIF(current_setting('app.username', true), ''),
        session_user::TEXT
    );
    stamp_action TEXT;
BEGIN
    IF TG_OP = 'INSERT' THEN
        stamp_action := 'ADD';
    ELSIF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
        NEW.stamp := OLD.stamp;
        RETURN NEW;
    ELSIF NOT OLD.is_deleted AND NEW.is_deleted THEN
        stamp_action := 'DELETE';
    ELSIF OLD.is_deleted AND NOT NEW.is_deleted THEN
        stamp_action := 'RESTORE';
    ELSE
        stamp_action := 'EDIT';
    END IF;

    NEW.stamp := stamp_action || ' ' || actor || ' ' ||
        to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD HH12:MI AM');
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sales_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    actor TEXT := COALESCE(
        NULLIF(auth.jwt() ->> 'email', ''),
        NULLIF(current_setting('app.username', true), ''),
        session_user::TEXT
    );
    audit_action TEXT;
    row_key TEXT;
BEGIN
    IF TG_TABLE_NAME = 'sales' THEN
        row_key := NEW.transno;
    ELSIF TG_TABLE_NAME = 'salesdetail' THEN
        row_key := NEW.transno || '|' || NEW.prodcode;
    ELSE
        row_key := NEW.orno;
    END IF;

    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.audit_log
            (table_name, action, record_key, old_values, new_values, action_by)
        VALUES
            (TG_TABLE_NAME, 'ADD', row_key, NULL, to_jsonb(NEW), actor);
        RETURN NULL;
    END IF;

    IF (to_jsonb(OLD) - 'stamp') = (to_jsonb(NEW) - 'stamp') THEN
        RETURN NULL;
    END IF;

    audit_action := CASE
        WHEN NOT OLD.is_deleted AND NEW.is_deleted THEN 'DELETE'
        WHEN OLD.is_deleted AND NOT NEW.is_deleted THEN 'RESTORE'
        ELSE 'EDIT'
    END;

    INSERT INTO public.audit_log
        (table_name, action, record_key, old_values, new_values, action_by)
    VALUES
        (TG_TABLE_NAME, audit_action, row_key, to_jsonb(OLD), to_jsonb(NEW), actor);
    RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.sales_check_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    active_children INTEGER;
BEGIN
    IF NEW.is_deleted AND NOT OLD.is_deleted THEN
        SELECT count(*)
          INTO active_children
          FROM (
              SELECT 1
                FROM public.salesdetail
               WHERE transno = OLD.transno
                 AND NOT is_deleted
              UNION ALL
              SELECT 1
                FROM public.payment
               WHERE transno = OLD.transno
                 AND NOT is_deleted
          ) AS related_rows;

        IF active_children > 0 THEN
            RAISE EXCEPTION
                'Cannot delete sale row: % active detail or payment record(s) still exist.',
                active_children;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sales_bu_check ON public.sales;
DROP TRIGGER IF EXISTS sales_biu_stamp ON public.sales;
DROP TRIGGER IF EXISTS salesdetail_biu_stamp ON public.salesdetail;
DROP TRIGGER IF EXISTS payment_biu_stamp ON public.payment;
DROP TRIGGER IF EXISTS sales_aiu_audit ON public.sales;
DROP TRIGGER IF EXISTS salesdetail_aiu_audit ON public.salesdetail;
DROP TRIGGER IF EXISTS payment_aiu_audit ON public.payment;

CREATE TRIGGER sales_bu_check
    BEFORE UPDATE ON public.sales
    FOR EACH ROW EXECUTE FUNCTION public.sales_check_delete();

CREATE TRIGGER sales_biu_stamp
    BEFORE INSERT OR UPDATE ON public.sales
    FOR EACH ROW EXECUTE FUNCTION public.sales_set_stamp();

CREATE TRIGGER salesdetail_biu_stamp
    BEFORE INSERT OR UPDATE ON public.salesdetail
    FOR EACH ROW EXECUTE FUNCTION public.sales_set_stamp();

CREATE TRIGGER payment_biu_stamp
    BEFORE INSERT OR UPDATE ON public.payment
    FOR EACH ROW EXECUTE FUNCTION public.sales_set_stamp();

CREATE TRIGGER sales_aiu_audit
    AFTER INSERT OR UPDATE ON public.sales
    FOR EACH ROW EXECUTE FUNCTION public.sales_audit();

CREATE TRIGGER salesdetail_aiu_audit
    AFTER INSERT OR UPDATE ON public.salesdetail
    FOR EACH ROW EXECUTE FUNCTION public.sales_audit();

CREATE TRIGGER payment_aiu_audit
    AFTER INSERT OR UPDATE ON public.payment
    FOR EACH ROW EXECUTE FUNCTION public.sales_audit();

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salesdetail ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.sales FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.salesdetail FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.payment FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.sales, public.salesdetail, public.payment TO authenticated;
GRANT INSERT (salesdate, custno, empno) ON public.sales TO authenticated;
GRANT UPDATE (salesdate, custno, empno, is_deleted) ON public.sales TO authenticated;
GRANT INSERT (transno, prodcode, quantity, is_deleted) ON public.salesdetail TO authenticated;
GRANT UPDATE (quantity, is_deleted) ON public.salesdetail TO authenticated;
GRANT INSERT (paydate, amount, transno) ON public.payment TO authenticated;
GRANT USAGE ON SEQUENCE public.sales_number_seq, public.payment_receipt_seq TO authenticated;

DROP POLICY IF EXISTS sales_authenticated_read ON public.sales;
DROP POLICY IF EXISTS sales_admin_insert ON public.sales;
DROP POLICY IF EXISTS sales_admin_update ON public.sales;
DROP POLICY IF EXISTS salesdetail_authenticated_read ON public.salesdetail;
DROP POLICY IF EXISTS salesdetail_admin_insert ON public.salesdetail;
DROP POLICY IF EXISTS salesdetail_admin_update ON public.salesdetail;
DROP POLICY IF EXISTS payment_authenticated_read ON public.payment;
DROP POLICY IF EXISTS payment_admin_insert ON public.payment;

CREATE POLICY sales_authenticated_read
    ON public.sales
    FOR SELECT
    TO authenticated
    USING (public.can_manage_sales() OR NOT is_deleted);

CREATE POLICY sales_admin_insert
    ON public.sales
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_sales() AND NOT is_deleted);

CREATE POLICY sales_admin_update
    ON public.sales
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_sales())
    WITH CHECK (public.can_manage_sales());

CREATE POLICY salesdetail_authenticated_read
    ON public.salesdetail
    FOR SELECT
    TO authenticated
    USING (
        public.can_manage_sales()
        OR (
            NOT is_deleted
            AND EXISTS (
                SELECT 1
                  FROM public.sales
                 WHERE sales.transno = salesdetail.transno
                   AND NOT sales.is_deleted
            )
        )
    );

CREATE POLICY salesdetail_admin_insert
    ON public.salesdetail
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.can_manage_sales()
        AND NOT is_deleted
        AND EXISTS (
            SELECT 1
              FROM public.sales
             WHERE sales.transno = salesdetail.transno
               AND NOT sales.is_deleted
        )
    );

CREATE POLICY salesdetail_admin_update
    ON public.salesdetail
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_sales())
    WITH CHECK (public.can_manage_sales());

CREATE POLICY payment_authenticated_read
    ON public.payment
    FOR SELECT
    TO authenticated
    USING (
        public.can_manage_sales()
        OR (
            NOT is_deleted
            AND EXISTS (
                SELECT 1
                  FROM public.sales
                 WHERE sales.transno = payment.transno
                   AND NOT sales.is_deleted
            )
        )
    );

CREATE POLICY payment_admin_insert
    ON public.payment
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.can_manage_sales()
        AND NOT is_deleted
        AND EXISTS (
            SELECT 1
              FROM public.sales
             WHERE sales.transno = payment.transno
               AND NOT sales.is_deleted
        )
    );

CREATE OR REPLACE FUNCTION public.save_sale(
    p_transno VARCHAR(8),
    p_salesdate DATE,
    p_custno VARCHAR(5),
    p_empno VARCHAR(5),
    p_details JSONB
)
RETURNS VARCHAR(8)
LANGUAGE plpgsql
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    v_transno VARCHAR(8);
    v_is_deleted BOOLEAN;
    v_old_salesdate DATE;
    v_old_custno VARCHAR(5);
    v_old_empno VARCHAR(5);
    v_detail JSONB;
    v_original_prodcode VARCHAR(6);
    v_prodcode VARCHAR(6);
    v_quantity NUMERIC(10,2);
    v_detail_deleted BOOLEAN;
    v_old_quantity NUMERIC(10,2);
    v_old_detail_deleted BOOLEAN;
BEGIN
    IF NOT public.can_manage_sales() THEN
        RAISE EXCEPTION 'Only Admin or Superadmin can save sales.';
    END IF;
    IF p_salesdate IS NULL OR p_custno IS NULL OR p_empno IS NULL THEN
        RAISE EXCEPTION 'Sale date, customer, and salesperson are required.';
    END IF;
    IF p_details IS NULL OR jsonb_typeof(p_details) <> 'array' THEN
        RAISE EXCEPTION 'Sale details must be provided as an array.';
    END IF;
    IF jsonb_array_length(p_details) = 0 THEN
        RAISE EXCEPTION 'At least one sale detail is required.';
    END IF;
    IF EXISTS (
        SELECT 1
          FROM jsonb_array_elements(p_details) AS detail(value)
         GROUP BY detail.value ->> 'prodcode'
        HAVING count(*) > 1
    ) THEN
        RAISE EXCEPTION 'A product can only appear once per sale.';
    END IF;

    v_transno := NULLIF(btrim(p_transno), '');
    IF v_transno IS NULL THEN
        IF NOT EXISTS (
            SELECT 1
              FROM public.customer
             WHERE custno = p_custno
               AND NOT is_deleted
        ) THEN
            RAISE EXCEPTION 'Customer % is not active.', p_custno;
        END IF;
        IF NOT EXISTS (
            SELECT 1
              FROM public.employee
             WHERE empno = p_empno
               AND NOT is_deleted
               AND sepdate IS NULL
        ) THEN
            RAISE EXCEPTION 'Salesperson % is not active.', p_empno;
        END IF;

        INSERT INTO public.sales (salesdate, custno, empno)
        VALUES (p_salesdate, p_custno, p_empno)
        RETURNING transno INTO v_transno;
        v_is_deleted := FALSE;
    ELSE
        SELECT is_deleted, salesdate, custno, empno
          INTO v_is_deleted, v_old_salesdate, v_old_custno, v_old_empno
          FROM public.sales
         WHERE transno = v_transno
         FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Sale % was not found.', v_transno;
        END IF;

        IF v_is_deleted THEN
            IF p_salesdate IS DISTINCT FROM v_old_salesdate
               OR p_custno IS DISTINCT FROM v_old_custno
               OR p_empno IS DISTINCT FROM v_old_empno THEN
                RAISE EXCEPTION 'The header of a deleted sale cannot be changed.';
            END IF;
        ELSE
            IF p_custno IS DISTINCT FROM v_old_custno AND NOT EXISTS (
                SELECT 1
                  FROM public.customer
                 WHERE custno = p_custno
                   AND NOT is_deleted
            ) THEN
                RAISE EXCEPTION 'Customer % is not active.', p_custno;
            END IF;
            IF p_empno IS DISTINCT FROM v_old_empno AND NOT EXISTS (
                SELECT 1
                  FROM public.employee
                 WHERE empno = p_empno
                   AND NOT is_deleted
                   AND sepdate IS NULL
            ) THEN
                RAISE EXCEPTION 'Salesperson % is not active.', p_empno;
            END IF;

            UPDATE public.sales
               SET salesdate = p_salesdate,
                   custno = p_custno,
                   empno = p_empno
             WHERE transno = v_transno;
        END IF;
    END IF;

    FOR v_detail IN
        SELECT value FROM jsonb_array_elements(p_details)
    LOOP
        v_original_prodcode := NULLIF(v_detail ->> 'original_prodcode', '');
        v_prodcode := NULLIF(v_detail ->> 'prodcode', '');
        v_quantity := NULLIF(v_detail ->> 'quantity', '')::NUMERIC(10,2);
        v_detail_deleted := COALESCE((v_detail ->> 'is_deleted')::BOOLEAN, FALSE);

        IF v_prodcode IS NULL OR v_quantity IS NULL OR v_quantity <= 0 THEN
            RAISE EXCEPTION 'Each sale detail needs a product and a positive quantity.';
        END IF;
        IF NOT v_detail_deleted AND NOT EXISTS (
            SELECT 1
              FROM public.product
             WHERE prodcode = v_prodcode
               AND NOT is_deleted
        ) THEN
            RAISE EXCEPTION 'Product % is not active.', v_prodcode;
        END IF;
        IF NOT v_detail_deleted AND NOT EXISTS (
            SELECT 1
              FROM public.pricehist
             WHERE prodcode = v_prodcode
               AND effdate <= p_salesdate
               AND NOT is_deleted
        ) THEN
            RAISE EXCEPTION 'Product % has no active price on the sale date.', v_prodcode;
        END IF;

        IF v_is_deleted THEN
            IF v_original_prodcode IS NULL OR v_original_prodcode <> v_prodcode THEN
                RAISE EXCEPTION 'Only restoring existing sale details is allowed on a deleted sale.';
            END IF;

            SELECT quantity, is_deleted
              INTO v_old_quantity, v_old_detail_deleted
              FROM public.salesdetail
             WHERE transno = v_transno
               AND prodcode = v_original_prodcode;

            IF NOT FOUND THEN
                RAISE EXCEPTION 'Sale detail % for sale % was not found.', v_original_prodcode, v_transno;
            END IF;
            IF v_quantity IS DISTINCT FROM v_old_quantity THEN
                RAISE EXCEPTION 'The quantity of a detail on a deleted sale cannot be changed.';
            END IF;
            IF v_detail_deleted IS DISTINCT FROM v_old_detail_deleted THEN
                IF v_detail_deleted OR NOT v_old_detail_deleted THEN
                    RAISE EXCEPTION 'Only restoring deleted sale details is allowed on a deleted sale.';
                END IF;
                UPDATE public.salesdetail
                   SET is_deleted = FALSE
                 WHERE transno = v_transno
                   AND prodcode = v_original_prodcode;
            END IF;
        ELSE
            IF v_original_prodcode IS NOT NULL AND v_original_prodcode <> v_prodcode THEN
                UPDATE public.salesdetail
                   SET is_deleted = TRUE
                 WHERE transno = v_transno
                   AND prodcode = v_original_prodcode
                   AND NOT is_deleted;
                IF NOT FOUND THEN
                    RAISE EXCEPTION 'Sale detail % for sale % cannot be changed.', v_original_prodcode, v_transno;
                END IF;
            END IF;

            UPDATE public.salesdetail
               SET quantity = v_quantity,
                   is_deleted = v_detail_deleted
             WHERE transno = v_transno
               AND prodcode = v_prodcode;
            IF NOT FOUND THEN
                IF v_detail_deleted THEN
                    RAISE EXCEPTION 'A new sale detail cannot be inserted as deleted.';
                END IF;
                INSERT INTO public.salesdetail (transno, prodcode, quantity)
                VALUES (v_transno, v_prodcode, v_quantity);
            END IF;
        END IF;
    END LOOP;

    RETURN v_transno;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_sale_payment(
    p_transno VARCHAR(8),
    p_paydate DATE,
    p_amount NUMERIC
)
RETURNS VARCHAR(8)
LANGUAGE plpgsql
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    v_salesdate DATE;
    v_detail_count BIGINT;
    v_priced_count BIGINT;
    v_sale_total NUMERIC;
    v_paid_total NUMERIC;
    v_orno VARCHAR(8);
BEGIN
    IF NOT public.can_manage_sales() THEN
        RAISE EXCEPTION 'Only Admin or Superadmin can record sale payments.';
    END IF;
    IF p_paydate IS NULL OR p_amount IS NULL OR p_amount <= 0 OR p_amount <> round(p_amount, 2) THEN
        RAISE EXCEPTION 'A payment date and a positive amount with at most two decimal places are required.';
    END IF;

    SELECT salesdate
      INTO v_salesdate
      FROM public.sales
     WHERE transno = p_transno
       AND NOT is_deleted
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Active sale % was not found.', p_transno;
    END IF;

    SELECT count(*) FILTER (WHERE price.unitprice IS NOT NULL),
           COALESCE(sum(round(detail.quantity * price.unitprice, 2)), 0)
      INTO v_priced_count, v_sale_total
      FROM public.salesdetail AS detail
      LEFT JOIN LATERAL (
          SELECT pricehist.unitprice
            FROM public.pricehist
           WHERE pricehist.prodcode = detail.prodcode
             AND pricehist.effdate <= v_salesdate
             AND NOT pricehist.is_deleted
           ORDER BY pricehist.effdate DESC
           LIMIT 1
      ) AS price ON TRUE
     WHERE detail.transno = p_transno
       AND NOT detail.is_deleted;

    SELECT count(*)
      INTO v_detail_count
      FROM public.salesdetail
     WHERE transno = p_transno
       AND NOT is_deleted;

    IF v_detail_count = 0 OR v_priced_count <> v_detail_count THEN
        RAISE EXCEPTION 'The sale has no complete set of active details with prices for its sale date.';
    END IF;

    SELECT COALESCE(sum(amount), 0)
      INTO v_paid_total
      FROM public.payment
     WHERE transno = p_transno
       AND NOT is_deleted;

    IF p_amount > v_sale_total - v_paid_total THEN
        RAISE EXCEPTION 'Payment exceeds the outstanding balance of %.',
            to_char(GREATEST(v_sale_total - v_paid_total, 0), 'FM9999999990.00');
    END IF;

    INSERT INTO public.payment (paydate, amount, transno)
    VALUES (p_paydate, p_amount, p_transno)
    RETURNING orno INTO v_orno;

    RETURN v_orno;
END;
$$;

REVOKE ALL ON FUNCTION public.save_sale(VARCHAR, DATE, VARCHAR, VARCHAR, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_sale(VARCHAR, DATE, VARCHAR, VARCHAR, JSONB) TO authenticated;
REVOKE ALL ON FUNCTION public.record_sale_payment(VARCHAR, DATE, NUMERIC) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_sale_payment(VARCHAR, DATE, NUMERIC) TO authenticated;

CREATE VIEW public.sales_active AS
    SELECT * FROM public.sales WHERE NOT is_deleted;

CREATE VIEW public.salesdetail_active AS
    SELECT * FROM public.salesdetail WHERE NOT is_deleted;

CREATE VIEW public.payment_active AS
    SELECT * FROM public.payment WHERE NOT is_deleted;
