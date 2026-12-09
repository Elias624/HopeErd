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

ANALYZE perf_customer;

-- ===== BEFORE: no search index =====
EXPLAIN (ANALYZE, BUFFERS)
SELECT custno, custname FROM perf_customer
 WHERE NOT is_deleted AND custname ILIKE '%abc%';

EXPLAIN (ANALYZE, BUFFERS)
SELECT custno, custname FROM perf_customer
 WHERE NOT is_deleted AND lower(custname) LIKE 'cust 0a%';

-- ===== Index 1: prefix search ("starts with") =====
CREATE INDEX ix_perf_name_prefix
    ON perf_customer (lower(custname) text_pattern_ops) WHERE NOT is_deleted;

-- ===== Index 2: contains search (ILIKE '%text%') =====
CREATE INDEX ix_perf_name_trgm
    ON perf_customer USING gin (custname gin_trgm_ops) WHERE NOT is_deleted;

ANALYZE perf_customer;

-- ===== AFTER =====
EXPLAIN (ANALYZE, BUFFERS)
SELECT custno, custname FROM perf_customer
 WHERE NOT is_deleted AND custname ILIKE '%abc%';          -- expect Bitmap Index Scan on trgm

EXPLAIN (ANALYZE, BUFFERS)
SELECT custno, custname FROM perf_customer
 WHERE NOT is_deleted AND lower(custname) LIKE 'cust 0a%'; -- expect Index/Bitmap scan on prefix

 -- ===== Apply to the REAL table (small, but keeps the app search fast later) =====
CREATE INDEX IF NOT EXISTS ix_customer_name_trgm
    ON customer USING gin (custname gin_trgm_ops) WHERE NOT is_deleted;
CREATE INDEX IF NOT EXISTS ix_product_desc_trgm
    ON product USING gin (description gin_trgm_ops) WHERE NOT is_deleted;

-- Price lookup plan (should use ix_pricehist_prod_eff from task 01)
EXPLAIN (ANALYZE, BUFFERS)
SELECT price_as_of('PC0001', '2010-07-12');

-- ===== Cleanup =====
DROP TABLE perf_customer;
