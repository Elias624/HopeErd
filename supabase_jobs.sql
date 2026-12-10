-- Job access for the Supabase-backed Jobs page.
-- Apply after migrations/001_hope_base_tables_and_sample_data.sql and
-- migrations/002_audit_trail_and_soft_delete.sql.

CREATE SEQUENCE IF NOT EXISTS public.job_number_seq
    AS INTEGER
    MINVALUE 1
    MAXVALUE 999
    NO CYCLE;

DO $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(substring(jobcode FROM 2)::INTEGER), 0) + 1
      INTO next_number
      FROM public.job
     WHERE jobcode ~ '^J[0-9]{3}$';

    IF next_number > 999 THEN
        RAISE EXCEPTION 'No generated job codes remain in the J001-J999 range.';
    END IF;

    PERFORM setval('public.job_number_seq', next_number, false);
END;
$$;

ALTER TABLE public.job
    ALTER COLUMN jobcode
    SET DEFAULT ('J' || lpad(nextval('public.job_number_seq')::TEXT, 3, '0'));

ALTER TABLE public.job
    ALTER COLUMN stamp TYPE VARCHAR(300);

ALTER TABLE public.audit_log
    ALTER COLUMN action_by TYPE VARCHAR(254);

CREATE OR REPLACE FUNCTION public.can_manage_jobs()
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

REVOKE ALL ON FUNCTION public.can_manage_jobs() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_jobs() TO authenticated;

CREATE OR REPLACE FUNCTION public.job_set_stamp()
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

CREATE OR REPLACE FUNCTION public.job_check_delete()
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
         WHERE jobcode = OLD.jobcode
           AND NOT is_deleted;

        IF active_job_history > 0 THEN
            RAISE EXCEPTION
                'Cannot delete job row: % active related record(s) still exist.',
                active_job_history;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.job_audit()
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
            ('job', 'ADD', NEW.jobcode, NULL, to_jsonb(NEW), actor);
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
        ('job', audit_action, NEW.jobcode, to_jsonb(OLD), to_jsonb(NEW), actor);
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS job_bu_check ON public.job;
DROP TRIGGER IF EXISTS job_biu_stamp ON public.job;
DROP TRIGGER IF EXISTS job_aiu_audit ON public.job;

CREATE TRIGGER job_bu_check
    BEFORE UPDATE ON public.job
    FOR EACH ROW EXECUTE FUNCTION public.job_check_delete();

CREATE TRIGGER job_biu_stamp
    BEFORE INSERT OR UPDATE ON public.job
    FOR EACH ROW EXECUTE FUNCTION public.job_set_stamp();

CREATE TRIGGER job_aiu_audit
    AFTER INSERT OR UPDATE ON public.job
    FOR EACH ROW EXECUTE FUNCTION public.job_audit();

ALTER TABLE public.job ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.job FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.job TO authenticated;
GRANT INSERT (jobdesc) ON TABLE public.job TO authenticated;
GRANT UPDATE (jobdesc, is_deleted) ON TABLE public.job TO authenticated;
GRANT USAGE ON SEQUENCE public.job_number_seq TO authenticated;

DROP POLICY IF EXISTS job_authenticated_read ON public.job;
DROP POLICY IF EXISTS job_admin_insert ON public.job;
DROP POLICY IF EXISTS job_admin_update ON public.job;

CREATE POLICY job_authenticated_read
    ON public.job
    FOR SELECT
    TO authenticated
    USING (public.can_manage_jobs() OR NOT is_deleted);

CREATE POLICY job_admin_insert
    ON public.job
    FOR INSERT
    TO authenticated
    WITH CHECK (public.can_manage_jobs() AND NOT is_deleted);

CREATE POLICY job_admin_update
    ON public.job
    FOR UPDATE
    TO authenticated
    USING (public.can_manage_jobs())
    WITH CHECK (public.can_manage_jobs());
