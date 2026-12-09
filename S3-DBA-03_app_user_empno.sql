-- S3-DBA-03  Link app_user.empno to employee
-- Run AFTER HopeDB_audit.sql and S3-DBA-01. Safe to run twice.
--
-- A login account may belong to an employee. empno is NULLABLE because some
-- accounts (e.g. a Superadmin) are not on the payroll.
-- If the team's app_user table already exists it is kept and only extended;
-- otherwise a minimal one (Student Guide section 2.4) is created so this script runs.

-- 1. Create app_user only if it does not exist yet
DO $$
BEGIN
  IF to_regclass('public.app_user') IS NULL THEN
    CREATE TABLE app_user (
        userid       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        firstname    VARCHAR(50)  NOT NULL,
        lastname     VARCHAR(50)  NOT NULL,
        email        VARCHAR(100) NOT NULL UNIQUE,
        passwordhash TEXT         NOT NULL,      -- a hash, never the password itself
        role         VARCHAR(10)  NOT NULL DEFAULT 'User'
                     CHECK (role IN ('Superadmin','Admin','User')),
        isblocked    BOOLEAN      NOT NULL DEFAULT FALSE
    );
  END IF;
END $$;

-- 2. Soft delete + stamp (same as every other table) and the link column
ALTER TABLE app_user
    ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS stamp      VARCHAR(60),
    ADD COLUMN IF NOT EXISTS empno      VARCHAR(5);

-- 3. Foreign key to employee: an account cannot point to an employee that does not exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint
                  WHERE conname = 'fk_app_user_employee'
                    AND conrelid = 'public.app_user'::regclass) THEN
    ALTER TABLE app_user
        ADD CONSTRAINT fk_app_user_employee
        FOREIGN KEY (empno) REFERENCES employee (empno);
  END IF;
END $$;

-- 4. At most one active account per employee (many accounts may have empno NULL).
--    Also the lookup index for the foreign key.
CREATE UNIQUE INDEX IF NOT EXISTS ux_app_user_empno_active
    ON app_user (empno) WHERE empno IS NOT NULL AND NOT is_deleted;

-- 5. Same protections as the other tables: stamp, no hard delete / truncate.
--    trg_audit_log is NOT attached on purpose: it copies whole rows into audit_log
--    as JSON, which would store every passwordhash there.
DROP TRIGGER IF EXISTS app_user_biu_stamp ON app_user;
CREATE TRIGGER app_user_biu_stamp BEFORE INSERT OR UPDATE ON app_user
    FOR EACH ROW EXECUTE FUNCTION trg_set_stamp();

DROP TRIGGER IF EXISTS app_user_bd_block ON app_user;
CREATE TRIGGER app_user_bd_block BEFORE DELETE ON app_user
    FOR EACH ROW EXECUTE FUNCTION trg_block_hard_delete();

DROP TRIGGER IF EXISTS app_user_bt_block ON app_user;
CREATE TRIGGER app_user_bt_block BEFORE TRUNCATE ON app_user
    FOR EACH STATEMENT EXECUTE FUNCTION trg_block_hard_delete();

-- 6. An employee cannot be soft-deleted while an active account is linked to them
--    (same rule trg_check_children applies to job history and sales).
CREATE OR REPLACE FUNCTION trg_employee_check_user() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_n INT;
BEGIN
    IF NEW.is_deleted AND NOT OLD.is_deleted THEN
        SELECT count(*) INTO v_n FROM app_user
         WHERE empno = OLD.empno AND NOT is_deleted;
        IF v_n > 0 THEN
            RAISE EXCEPTION 'Cannot delete employee row: % active app_user account(s) still linked.', v_n;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS employee_bu_check_user ON employee;
CREATE TRIGGER employee_bu_check_user BEFORE UPDATE ON employee
    FOR EACH ROW EXECUTE FUNCTION trg_employee_check_user();

-- 7. Tests. Temporary rows are rolled back.
--    (If your own app_user has more NOT NULL columns, add them to the test INSERTs.)
DO $$
DECLARE
  v_msg TEXT;
BEGIN
  -- 1. unknown employee rejected
  BEGIN
    INSERT INTO app_user (firstname, lastname, email, passwordhash, empno)
    VALUES ('T', 'One', 't1@test.local', 'x', '99999');
    RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: unknown empno';
  EXCEPTION WHEN foreign_key_violation THEN
    RAISE NOTICE 'PASS 1: account for a non-existent employee rejected';
  END;

  -- 2. account with no employee is allowed, several of them
  BEGIN
    INSERT INTO app_user (firstname, lastname, email, passwordhash)
    VALUES ('T', 'Two', 't2@test.local', 'x'), ('T', 'Three', 't3@test.local', 'x');
    RAISE NOTICE 'PASS 2: accounts without an employee allowed';
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 3 and 4. one active account per employee; a soft-deleted one frees the employee
  BEGIN
    INSERT INTO app_user (firstname, lastname, email, passwordhash, empno)
    VALUES ('T', 'Four', 't4@test.local', 'x', '00001');
    BEGIN
      INSERT INTO app_user (firstname, lastname, email, passwordhash, empno)
      VALUES ('T', 'Five', 't5@test.local', 'x', '00001');
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: second account for 00001';
    EXCEPTION WHEN unique_violation THEN
      RAISE NOTICE 'PASS 3: second active account for the same employee rejected';
    END;

    UPDATE app_user SET is_deleted = true WHERE email = 't4@test.local';
    INSERT INTO app_user (firstname, lastname, email, passwordhash, empno)
    VALUES ('T', 'Five', 't5@test.local', 'x', '00001');
    RAISE NOTICE 'PASS 4: employee can get a new account after the old one is soft-deleted';
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 5 and 6. employee with a linked active account cannot be soft-deleted
  BEGIN
    INSERT INTO employee (empno, lastname, firstname, gender, birthdate, hiredate)
    VALUES ('99998', 'Test', 'Linked', 'F', DATE '1990-01-01', DATE '2026-01-01');
    INSERT INTO app_user (firstname, lastname, email, passwordhash, empno)
    VALUES ('T', 'Six', 't6@test.local', 'x', '99998');

    BEGIN
      UPDATE employee SET is_deleted = true WHERE empno = '99998';
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: employee with active account deleted';
    EXCEPTION WHEN raise_exception THEN
      IF SQLERRM NOT LIKE '%app_user%' THEN RAISE; END IF;
      RAISE NOTICE 'PASS 5: employee with active account blocked -> %', SQLERRM;
    END;

    UPDATE app_user SET is_deleted = true WHERE email = 't6@test.local';
    UPDATE employee SET is_deleted = true WHERE empno = '99998';
    RAISE NOTICE 'PASS 6: employee can be soft-deleted once the account is soft-deleted';
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;

  -- 7. hard delete of an account is blocked
  BEGIN
    INSERT INTO app_user (firstname, lastname, email, passwordhash)
    VALUES ('T', 'Seven', 't7@test.local', 'x');
    BEGIN
      DELETE FROM app_user WHERE email = 't7@test.local';
      RAISE EXCEPTION USING ERRCODE='P0999', MESSAGE='NOT BLOCKED: hard delete of app_user';
    EXCEPTION WHEN raise_exception THEN
      IF SQLERRM NOT LIKE 'Hard delete%' THEN RAISE; END IF;
      RAISE NOTICE 'PASS 7: hard delete of an account blocked';
    END;
    RAISE EXCEPTION USING ERRCODE='P0998', MESSAGE='rollback test data';
  EXCEPTION WHEN SQLSTATE 'P0998' THEN NULL;
  END;
END $$;

-- 8. Verification: the link, and any account whose empno has no employee (expect 0 rows)
SELECT conname, pg_get_constraintdef(oid) AS definition
  FROM pg_constraint WHERE conname = 'fk_app_user_employee';

SELECT u.userid, u.email, u.role, u.empno, c.lastname, c.firstname, c.jobdesc, c.deptname
  FROM app_user u
  LEFT JOIN employee_current_job c ON c.empno = u.empno
 WHERE NOT u.is_deleted
 ORDER BY u.userid;

SELECT u.userid, u.email, u.empno
  FROM app_user u LEFT JOIN employee e ON e.empno = u.empno
 WHERE u.empno IS NOT NULL AND e.empno IS NULL;
