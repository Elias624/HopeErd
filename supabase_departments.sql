-- Department access for the Supabase-backed Departments page.
-- Apply after migrations/001_hope_base_tables_and_sample_data.sql and
-- migrations/002_audit_trail_and_soft_delete.sql.

CREATE SEQUENCE IF NOT EXISTS public.department_number_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(deptcode::INTEGER), 0) + 1
      INTO next_number
      FROM public.department
     WHERE deptcode ~ '^[0-9]{3}$';

    IF next_number > 999 THEN
        RAISE EXCEPTION 'No department codes remain in the 001-999 range.';
    END IF;

    PERFORM setval('public.department_number_seq', next_number, false);
END;
$$;

ALTER TABLE public.department
    ALTER COLUMN deptcode
    SET DEFAULT lpad(nextval('public.department_number_seq')::TEXT, 3, '0');

ALTER TABLE public.department
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.audit_log
    ALTER COLUMN action_by TYPE VARCHAR(254);

CREATE OR REPLACE FUNCTION public.can_manage_departments()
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

REVOKE ALL ON FUNCTION public.can_manage_departments() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_departments() TO authenticated;

CREATE OR REPLACE FUNCTION public.department_set_stamp()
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

CREATE OR REPLACE FUNCTION public.department_check_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
DECLARE
    active_job_history INTEGER;
BEGIN
    IF NEW.is_deleted AND NOT OLD.is_deleted THEN
        SELECT count(*)
          INTO active_job_history
          FROM public.jobhistory
         WHERE deptcode = OLD.deptcode
           AND NOT is_deleted;

        IF active_job_history > 0 THEN
            RAISE EXCEPTION
                'Cannot delete department row: % active related record(s) still exist.',
                active_job_history;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.department_audit()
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
            ('department', 'ADD', NEW.deptcode, NULL, to_jsonb(NEW), actor);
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
        ('department', audit_action, NEW.deptcode, to_jsonb(OLD), to_jsonb(NEW), actor);
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS department_bu_check ON public.department;
DROP TRIGGER IF EXISTS department_biu_stamp ON public.department;
DROP TRIGGER IF EXISTS department_aiu_audit ON public.department;

CREATE TRIGGER department_bu_check
    BEFORE UPDATE ON public.department
    FOR EACH ROW EXECUTE FUNCTION public.department_check_delete();

CREATE TRIGGER department_biu_stamp
    BEFORE INSERT OR UPDATE ON public.department
    FOR EACH ROW EXECUTE FUNCTION public.department_set_stamp();

CREATE TRIGGER department_aiu_audit
    AFTER INSERT OR UPDATE ON public.department
    FOR EACH ROW EXECUTE FUNCTION public.department_audit();

ALTER TABLE public.department ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.department FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.department TO authenticated;
GRANT INSERT (deptname) ON TABLE public.department TO authenticated;
GRANT UPDATE (deptname, is_deleted) ON TABLE public.department TO authenticated;
GRANT USAGE ON SEQUENCE public.department_number_seq TO authenticated;

DROP POLICY IF EXISTS department_authenticated_read ON public.department;
DROP POLICY IF EXISTS department_admin_insert ON public.department;
DROP POLICY IF EXISTS department_admin_update ON public.department;

CREATE POLICY department_authenticated_read
    ON public.department
    FOR SELECT
    TO authenticated
    USING (public.can_manage_departments() OR NOT is_deleted);

CREATE POLICY department_admin_insert
    ON public.department
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_departments() AND NOT is_deleted);

CREATE POLICY department_admin_update
    ON public.department
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_departments())
    WITH CHECK (public.can_manage_departments());
