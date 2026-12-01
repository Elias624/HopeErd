-- S2-DBA-05  Demo data for customer, product, price history
-- Idempotent: safe to run twice. Run BEFORE S2-DBA-04.
-- Stamps are filled automatically by the triggers.

-- Customer with NO sales: used to demo a successful soft delete
INSERT INTO customer (custno, custname, address, payterm)
VALUES ('C0083', 'Demo Customer NoSales', '1 Demo St, Quezon City, PH', 'COD')
ON CONFLICT (custno) DO NOTHING;

-- Customer who has sales (already exists: C0001) -> demo of a BLOCKED delete.

-- Product with NO price and NO sales (like P-004 "Safety Gloves": price shows "—")
INSERT INTO product (prodcode, description, unit)
VALUES ('ZZ0001', 'Demo Safety Gloves XL', 'pc')
ON CONFLICT (prodcode) DO NOTHING;

-- Product with two prices on different dates: demo of price history / as-of query
INSERT INTO product (prodcode, description, unit)
VALUES ('ZZ0002', 'Demo Lubricant Oil 5L', 'ltr')
ON CONFLICT (prodcode) DO NOTHING;

INSERT INTO pricehist (effdate, prodcode, unitprice) VALUES
  ('2026-01-01', 'ZZ0002', 28.00),
  ('2026-10-01', 'ZZ0002', 31.50)
ON CONFLICT (effdate, prodcode) DO NOTHING;

-- Checks
SELECT price_as_of('ZZ0002', '2026-06-01') AS before_change,   -- 28.00
       price_as_of('ZZ0002', '2026-11-01') AS after_change,    -- 31.50
       price_as_of('ZZ0001', current_date) AS no_price;        -- NULL

SELECT * FROM product_current_price WHERE prodcode LIKE 'ZZ%';
