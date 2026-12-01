-- S2-DBA-06  Search performance check and index tuning
-- Uses a scratch table (perf_customer) so the real tables and the
-- append-only audit_log are not polluted with 100k test rows.
-- Run in psql; copy the EXPLAIN output into README.md.

CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- may need a superuser once

DROP TABLE IF EXISTS perf_customer;
CREATE TABLE perf_customer (
    custno     TEXT PRIMARY KEY,
    custname   TEXT NOT NULL,
    address    TEXT,
    payterm    TEXT,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO perf_customer (custno, custname, address, payterm, is_deleted)
SELECT 'P' || lpad(i::text, 7, '0'),
       'Cust ' || substr(md5(i::text), 1, 12) || ' Inc',
       i || ' Main St',
       (ARRAY['COD','30D','45D'])[1 + i % 3],
       (i % 20 = 0)                         -- 5% soft-deleted
FROM generate_series(1, 100000) i;