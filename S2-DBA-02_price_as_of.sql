-- S2-DBA-02  Query: current price as of a given date
-- Price in force = latest active pricehist row with effdate <= the date.
-- Returns NULL when the product has no price yet (the "—" in the Product screen).

CREATE OR REPLACE FUNCTION price_as_of(p_prod TEXT, p_date DATE DEFAULT current_date)
RETURNS NUMERIC
LANGUAGE sql STABLE AS $$
    SELECT unitprice
      FROM pricehist
     WHERE prodcode = p_prod
       AND effdate <= p_date
       AND NOT is_deleted
     ORDER BY effdate DESC
     LIMIT 1;
$$;

-- Product master list with current price (matches Figure 11 / Figure 29)
CREATE OR REPLACE VIEW product_current_price AS
SELECT p.prodcode, p.description, p.unit,
       price_as_of(p.prodcode, current_date) AS current_price
  FROM product_active p;

  -- Unit price of each sale line as of the sale date (old sales keep old prices)
CREATE OR REPLACE VIEW v_saleline AS
SELECT s.transno, s.salesdate, s.custno, s.empno,
       d.prodcode, d.quantity,
       price_as_of(d.prodcode, s.salesdate)                AS unitprice,
       d.quantity * price_as_of(d.prodcode, s.salesdate)   AS linetotal
  FROM sales s
  JOIN salesdetail d ON d.transno = s.transno
 WHERE NOT s.is_deleted AND NOT d.is_deleted;

-- ---- Tests (expected values in comments) ----
SELECT price_as_of('PC0001', '2010-07-01');   -- 499.99 (before the 2010-07-12 change)
SELECT price_as_of('PC0001', '2010-07-12');   -- 454.54 (change takes effect on that day)
SELECT price_as_of('PC0001', '2010-05-14');   -- NULL   (before first price)
SELECT price_as_of('PF0002', '2010-09-01');   -- 58.41  (2010-08-16 price)
SELECT price_as_of('NB0005', '2011-01-31');   -- NULL   (first price starts 2011-02-01)
SELECT price_as_of('NB0005', '2011-02-01');   -- 1184.72

-- Sale total, derived not stored (TR000001 = 10x20.43 + 10x8.37 + 10x119.68 + 10x179.99 ... by date)
SELECT transno, sum(linetotal) AS total FROM v_saleline GROUP BY transno ORDER BY transno LIMIT 5;
