-- S2-DBA-03  Validation constraints (payterm, unit, non-empty text)
-- Already in HopeDB: pay_ck (payterm IN COD/30D/45D), unit_ck (pc/ea/mtr/pkg/ltr),
-- unitP_ck (price > 0), quantity_ck, salary_ck.
-- NOTE: the student guide shows 'Net 30', 'COD', 'Prepaid'. Decide with the team
-- which set is authoritative BEFORE running section 2.

-- 1. Non-empty text
ALTER TABLE customer ALTER COLUMN custname SET NOT NULL;
ALTER TABLE product  ALTER COLUMN description SET NOT NULL;

ALTER TABLE customer DROP CONSTRAINT IF EXISTS custname_ck;
ALTER TABLE customer ADD  CONSTRAINT custname_ck CHECK (btrim(custname) <> '');

ALTER TABLE product  DROP CONSTRAINT IF EXISTS proddesc_ck;
ALTER TABLE product  ADD  CONSTRAINT proddesc_ck CHECK (btrim(description) <> '');

-- payterm should not be NULL either (every customer has terms)
ALTER TABLE customer ALTER COLUMN payterm SET NOT NULL;

-- 2. Quick constraint tests: each must fail. Wrapped so the script keeps going.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    $q$INSERT INTO customer(custno,custname,address,payterm) VALUES('T0001','  ','x','COD')$q$,
    $q$INSERT INTO customer(custno,custname,address,payterm) VALUES('T0002','Bad Terms','x','99D')$q$,
    $q$INSERT INTO product(prodcode,description,unit) VALUES('T00001','Bad Unit','box')$q$,
    $q$INSERT INTO product(prodcode,description,unit) VALUES('T00002','','ea')$q$,
    $q$INSERT INTO pricehist(effdate,prodcode,unitprice) VALUES('2026-01-01','AK0001',0)$q$
  ] LOOP
    BEGIN
      EXECUTE t;
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: '||t;
    EXCEPTION WHEN check_violation OR not_null_violation THEN
      RAISE NOTICE 'PASS (rejected): %', t;
    END;
  END LOOP;
END $$;