-- Product and price-history access for the Supabase-backed Products page.
-- Apply after migrations/001_hope_base_tables_and_sample_data.sql and
-- migrations/002_audit_trail_and_soft_delete.sql.

CREATE SEQUENCE IF NOT EXISTS public.product_number_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 99999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(substring(prodcode FROM 2)::INTEGER), 0) + 1
      INTO next_number
      FROM public.product
     WHERE prodcode ~ '^P[0-9]{5}$';

    IF next_number > 99999 THEN
        RAISE EXCEPTION 'No product numbers remain in the P00001-P99999 range.';
    END IF;

    PERFORM setval('public.product_number_seq', next_number, false);
END;
$$;

ALTER TABLE public.product
    ALTER COLUMN prodcode
    SET DEFAULT ('P' || lpad(nextval('public.product_number_seq')::TEXT, 5, '0'));

ALTER TABLE public.product
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.pricehist
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.audit_log
    ALTER COLUMN action_by TYPE VARCHAR(254);

CREATE OR REPLACE FUNCTION public.can_manage_catalog()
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

REVOKE ALL ON FUNCTION public.can_manage_catalog() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_catalog() TO authenticated;

CREATE OR REPLACE FUNCTION public.catalog_set_stamp()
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

CREATE OR REPLACE FUNCTION public.product_check_delete()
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
               WHERE prodcode = OLD.prodcode
                 AND NOT is_deleted
              UNION ALL
              SELECT 1
                FROM public.pricehist
               WHERE prodcode = OLD.prodcode
                 AND NOT is_deleted
          ) AS related_rows;

        IF active_children > 0 THEN
            RAISE EXCEPTION
                'Cannot delete product row: % active related record(s) still exist.',
                active_children;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.catalog_audit()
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
    IF TG_TABLE_NAME = 'product' THEN
        row_key := NEW.prodcode;
    ELSE
        row_key := NEW.effdate::TEXT || '|' || NEW.prodcode;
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

DROP TRIGGER IF EXISTS product_aiu_audit ON public.product;
DROP TRIGGER IF EXISTS pricehist_aiu_audit ON public.pricehist;
DROP TRIGGER IF EXISTS product_biu_stamp ON public.product;
DROP TRIGGER IF EXISTS pricehist_biu_stamp ON public.pricehist;
DROP TRIGGER IF EXISTS product_bu_check ON public.product;

CREATE TRIGGER product_bu_check
    BEFORE UPDATE ON public.product
    FOR EACH ROW EXECUTE FUNCTION public.product_check_delete();

CREATE TRIGGER product_biu_stamp
    BEFORE INSERT OR UPDATE ON public.product
    FOR EACH ROW EXECUTE FUNCTION public.catalog_set_stamp();

CREATE TRIGGER pricehist_biu_stamp
    BEFORE INSERT OR UPDATE ON public.pricehist
    FOR EACH ROW EXECUTE FUNCTION public.catalog_set_stamp();

CREATE TRIGGER product_aiu_audit
    AFTER INSERT OR UPDATE ON public.product
    FOR EACH ROW EXECUTE FUNCTION public.catalog_audit();

CREATE TRIGGER pricehist_aiu_audit
    AFTER INSERT OR UPDATE ON public.pricehist
    FOR EACH ROW EXECUTE FUNCTION public.catalog_audit();

ALTER TABLE public.product ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricehist ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.product FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.pricehist FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.product, public.pricehist TO authenticated;
GRANT INSERT (description, unit) ON TABLE public.product TO authenticated;
GRANT UPDATE (description, unit, is_deleted) ON TABLE public.product TO authenticated;
GRANT INSERT (effdate, prodcode, unitprice) ON TABLE public.pricehist TO authenticated;
GRANT UPDATE (effdate, unitprice, is_deleted) ON TABLE public.pricehist TO authenticated;
GRANT USAGE ON SEQUENCE public.product_number_seq TO authenticated;

DROP POLICY IF EXISTS product_authenticated_read ON public.product;
DROP POLICY IF EXISTS product_admin_insert ON public.product;
DROP POLICY IF EXISTS product_admin_update ON public.product;
DROP POLICY IF EXISTS pricehist_authenticated_read ON public.pricehist;
DROP POLICY IF EXISTS pricehist_admin_insert ON public.pricehist;
DROP POLICY IF EXISTS pricehist_admin_update ON public.pricehist;

CREATE POLICY product_authenticated_read
    ON public.product
    FOR SELECT
    TO authenticated
    USING (public.can_manage_catalog() OR NOT is_deleted);

CREATE POLICY product_admin_insert
    ON public.product
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_catalog() AND NOT is_deleted);

CREATE POLICY product_admin_update
    ON public.product
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_catalog())
    WITH CHECK (public.can_manage_catalog());

CREATE POLICY pricehist_authenticated_read
    ON public.pricehist
    FOR SELECT
    TO authenticated
    USING (
        public.can_manage_catalog()
        OR (
            NOT is_deleted
            AND EXISTS (
                SELECT 1
                  FROM public.product
                 WHERE product.prodcode = pricehist.prodcode
                   AND NOT product.is_deleted
            )
        )
    );

CREATE POLICY pricehist_admin_insert
    ON public.pricehist
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_catalog() AND NOT is_deleted);

CREATE POLICY pricehist_admin_update
    ON public.pricehist
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_catalog())
    WITH CHECK (public.can_manage_catalog());
