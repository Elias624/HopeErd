-- Supabase Auth identity mapping and least-privilege app profile lookup.
-- Run this in the Supabase SQL Editor after the Hope ERP tables are present.

ALTER TABLE public.app_user
    ADD COLUMN IF NOT EXISTS auth_user_id UUID;

CREATE UNIQUE INDEX IF NOT EXISTS uq_app_user_auth_user_id
    ON public.app_user (auth_user_id)
    WHERE auth_user_id IS NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'app_user_auth_user_id_fkey'
          AND conrelid = 'public.app_user'::regclass
    ) THEN
        ALTER TABLE public.app_user
            ADD CONSTRAINT app_user_auth_user_id_fkey
            FOREIGN KEY (auth_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_app_profile()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $$
    SELECT jsonb_build_object(
        'user_id', u.user_id,
        'email', u.email,
        'first_name', u.first_name,
        'last_name', u.last_name,
        'role', r.role_name,
        'rights', COALESCE(
            jsonb_agg(DISTINCT up.right_code)
                FILTER (WHERE up.right_code IS NOT NULL AND NOT up.is_deleted),
            '[]'::jsonb
        )
    )
    FROM public.app_user AS u
    JOIN public.role AS r
      ON r.role_id = u.role_id
     AND NOT r.is_deleted
    LEFT JOIN public.user_permission AS up
      ON up.user_id = u.user_id
    WHERE u.auth_user_id = auth.uid()
      AND NOT u.is_blocked
      AND NOT u.is_deleted
    GROUP BY u.user_id, r.role_name;
$$;

REVOKE ALL ON FUNCTION public.get_my_app_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_app_profile() TO authenticated;

-- After inviting the corresponding email in Supabase Auth, link that Auth user
-- to the existing Hope ERP account by running this for the invited address:
--
-- UPDATE public.app_user AS app
-- SET auth_user_id = auth_user.id
-- FROM auth.users AS auth_user
-- WHERE lower(auth_user.email) = lower(app.email)
--   AND auth_user.email_confirmed_at IS NOT NULL
--   AND lower(app.email) = lower('person@example.com')
--   AND app.auth_user_id IS NULL;
