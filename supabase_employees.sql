-- Employee access for the Supabase-backed Employees page.
-- Apply after migrations/001_hope_base_tables_and_sample_data.sql and
-- migrations/002_audit_trail_and_soft_delete.sql.

CREATE SEQUENCE IF NOT EXISTS public.employee_number_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 99999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(empno::INTEGER), 0) + 1
      INTO next_number
      FROM public.employee
     WHERE empno ~ '^[0-9]{5}$';

    IF next_number > 99999 THEN
        RAISE EXCEPTION 'No employee numbers remain in the 00001-99999 range.';
    END IF;

    PERFORM setval('public.employee_number_seq', next_number, false);
END;
$$;

ALTER TABLE public.employee
    ALTER COLUMN empno
    SET DEFAULT lpad(nextval('public.employee_number_seq')::TEXT, 5, '0');

ALTER TABLE public.employee
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.audit_log
    ALTER COLUMN action_by TYPE VARCHAR(254);

CREATE OR REPLACE FUNCTION public.can_manage_employees()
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

REVOKE ALL ON FUNCTION public.can_manage_employees() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_employees() TO authenticated;

CREATE OR REPLACE FUNCTION public.employee_set_stamp()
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

CREATE OR REPLACE FUNCTION public.employee_check_delete()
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
                FROM public.jobhistory
               WHERE empno = OLD.empno
                 AND NOT is_deleted
              UNION ALL
              SELECT 1
                FROM public.sales
               WHERE empno = OLD.empno
                 AND NOT is_deleted
          ) AS related_rows;

        IF active_children > 0 THEN
            RAISE EXCEPTION
                'Cannot delete employee row: % active related record(s) still exist.',
                active_children;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.employee_audit()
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
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.audit_log
            (table_name, action, record_key, old_values, new_values, action_by)
        VALUES
            ('employee', 'ADD', NEW.empno, NULL, to_jsonb(NEW), actor);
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
        ('employee', audit_action, NEW.empno, to_jsonb(OLD), to_jsonb(NEW), actor);
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS employee_bu_check ON public.employee;
DROP TRIGGER IF EXISTS employee_biu_stamp ON public.employee;
DROP TRIGGER IF EXISTS employee_aiu_audit ON public.employee;

CREATE TRIGGER employee_bu_check
    BEFORE UPDATE ON public.employee
    FOR EACH ROW EXECUTE FUNCTION public.employee_check_delete();

CREATE TRIGGER employee_biu_stamp
    BEFORE INSERT OR UPDATE ON public.employee
    FOR EACH ROW EXECUTE FUNCTION public.employee_set_stamp();

CREATE TRIGGER employee_aiu_audit
    AFTER INSERT OR UPDATE ON public.employee
    FOR EACH ROW EXECUTE FUNCTION public.employee_audit();

ALTER TABLE public.employee ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.employee FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.employee TO authenticated;
GRANT INSERT (lastname, firstname, gender, birthdate, hiredate, sepdate)
    ON TABLE public.employee TO authenticated;
GRANT UPDATE (lastname, firstname, gender, birthdate, hiredate, sepdate, is_deleted)
    ON TABLE public.employee TO authenticated;
GRANT USAGE ON SEQUENCE public.employee_number_seq TO authenticated;

DROP POLICY IF EXISTS employee_authenticated_read ON public.employee;
DROP POLICY IF EXISTS employee_admin_insert ON public.employee;
DROP POLICY IF EXISTS employee_admin_update ON public.employee;

CREATE POLICY employee_authenticated_read
    ON public.employee
    FOR SELECT
    TO authenticated
    USING (public.can_manage_employees() OR NOT is_deleted);

CREATE POLICY employee_admin_insert
    ON public.employee
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_employees() AND NOT is_deleted);

CREATE POLICY employee_admin_update
    ON public.employee
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_employees())
    WITH CHECK (public.can_manage_employees());
