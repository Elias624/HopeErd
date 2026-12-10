-- S4-DBA-04  Audit log query with filters
-- Run AFTER the migrations (needs audit_log.action_by_user_id from 005). Safe to run twice.
--
-- Every filter is optional: pass NULL to skip it. Newest entries come first.
-- Dates are calendar days in Asia/Manila, the same zone the stamps use.
-- total_rows is the number of matches before paging.
--
-- old_values / new_values can hold salaries and birth dates, so the backend should
-- let only Superadmin / Admin call this.

CREATE OR REPLACE FUNCTION audit_log_search(
    p_table      TEXT DEFAULT NULL,    -- 'customer', 'sales', ...
    p_action     TEXT DEFAULT NULL,    -- ADD / EDIT / DELETE / RESTORE
    p_user       TEXT DEFAULT NULL,    -- part of the e-mail or database login
    p_record_key TEXT DEFAULT NULL,    -- exact key, e.g. 'C0001' or 'TR000001|AK0001'
    p_from       DATE DEFAULT NULL,
    p_to         DATE DEFAULT NULL,
    p_limit      INT  DEFAULT 50,
    p_offset     INT  DEFAULT 0)
RETURNS TABLE (audit_id BIGINT, action_at TIMESTAMPTZ, table_name TEXT, action TEXT,
               record_key TEXT, action_by TEXT, action_by_user_id INT,
               old_values JSONB, new_values JSONB, total_rows BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT a.audit_id, a.action_at, a.table_name::TEXT, a.action::TEXT,
           a.record_key::TEXT, a.action_by::TEXT, a.action_by_user_id,
           a.old_values, a.new_values, count(*) OVER ()
      FROM audit_log a
     WHERE (p_table      IS NULL OR a.table_name = lower(p_table))
       AND (p_action     IS NULL OR a.action = upper(p_action))
       AND (p_user       IS NULL OR strpos(lower(a.action_by), lower(p_user)) > 0)
       AND (p_record_key IS NULL OR a.record_key = p_record_key)
       AND (p_from       IS NULL OR a.action_at >= p_from::TIMESTAMP AT TIME ZONE 'Asia/Manila')
       AND (p_to         IS NULL OR a.action_at <  (p_to + 1)::TIMESTAMP AT TIME ZONE 'Asia/Manila')
     ORDER BY a.audit_id DESC
     LIMIT p_limit OFFSET p_offset;
$$;

CREATE INDEX IF NOT EXISTS ix_audit_log_table_key ON audit_log (table_name, record_key);
CREATE INDEX IF NOT EXISTS ix_audit_log_action_at ON audit_log (action_at);

-- Usage
SELECT audit_id, table_name, action, record_key, action_by, total_rows
  FROM audit_log_search(p_limit => 5);
SELECT audit_id, record_key, action
  FROM audit_log_search(p_table => 'customer', p_action => 'ADD', p_limit => 5);
