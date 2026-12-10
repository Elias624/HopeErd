r"""Smoke-test Supabase Auth UI flows with mocked Auth and profile API responses.

Run while the app server is running:
  python tests\smoke\smoke_test_supabase_auth.py http://localhost:8000
"""
import base64
import json
import sys
import time
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
USER_ID = "11111111-2222-4333-8444-555555555555"
EMAIL = "qa@example.com"
PASSWORD = "CorrectPass1!"
CUSTOMERS = [{
    "custno": "C0001",
    "custname": "Acme Corporation",
    "address": "123 Main St",
    "payterm": "30D",
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
PRODUCTS = [{
    "prodcode": "AK0001",
    "description": "Widget",
    "unit": "pc",
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
PRICEHIST = [{
    "effdate": "2020-01-01",
    "prodcode": "AK0001",
    "unitprice": 4.5,
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
EMPLOYEES = [{
    "empno": "00001",
    "lastname": "Smith",
    "firstname": "John",
    "gender": "M",
    "birthdate": "1985-02-20",
    "hiredate": "2010-05-11",
    "sepdate": None,
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
DEPARTMENTS = [{
    "deptcode": "ACT",
    "deptname": "Accounting",
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
JOBS = [{
    "jobcode": "PRES",
    "jobdesc": "President",
    "is_deleted": False,
    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
}]
SALES = []
SALEDETAILS = []
PAYMENTS = []


def cors_headers():
    return {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info, prefer, range, range-unit",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    }


def respond_json(route, data, status=200):
    route.fulfill(
        status=status,
        content_type="application/json",
        headers=cors_headers(),
        body=json.dumps(data),
    )


def b64url(value):
    encoded = base64.urlsafe_b64encode(json.dumps(value).encode()).decode()
    return encoded.rstrip("=")


def make_token():
    now = int(time.time())
    return ".".join([
        b64url({"alg": "HS256", "typ": "JWT"}),
        b64url({
            "sub": USER_ID,
            "aud": "authenticated",
            "role": "authenticated",
            "email": EMAIL,
            "iat": now,
            "exp": now + 3600,
        }),
        "test-signature",
    ])


def main():
    errors = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context()
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        token = make_token()

        def auth_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            body = route.request.post_data_json
            if body.get("password") != PASSWORD:
                respond_json(route, {"code": "invalid_credentials", "message": "Invalid login credentials"}, 400)
                return

            now = int(time.time())
            respond_json(
                route,
                {
                    "access_token": token,
                    "token_type": "bearer",
                    "expires_in": 3600,
                    "expires_at": now + 3600,
                    "refresh_token": "mock-refresh-token",
                    "user": {
                        "id": USER_ID,
                        "aud": "authenticated",
                        "role": "authenticated",
                        "email": EMAIL,
                        "email_confirmed_at": "2026-01-01T00:00:00Z",
                        "app_metadata": {"provider": "email", "providers": ["email"]},
                        "user_metadata": {},
                        "created_at": "2026-01-01T00:00:00Z",
                        "updated_at": "2026-01-01T00:00:00Z",
                    },
                },
            )

        def customer_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            query = parse_qs(urlparse(route.request.url).query)
            if route.request.method == "GET":
                assert query.get("select") in (
                    ["custno,custname,address,payterm,is_deleted,stamp"],
                    ["custno,custname,is_deleted"],
                )
                respond_json(route, CUSTOMERS)
            elif route.request.method == "POST":
                assert set(route.request.post_data_json) == {"custname", "address", "payterm"}
                assert route.request.post_data_json["payterm"] == "30D"
                inserted = {
                    **route.request.post_data_json,
                    "custno": "C0002",
                    "is_deleted": False,
                    "stamp": "ADD qa@example.com 2026-12-11 01:00 AM",
                }
                CUSTOMERS.append(inserted)
                respond_json(route, inserted)
            elif route.request.method == "PATCH":
                customer_no = query.get("custno", [""])[0].replace("eq.", "")
                existing = next(customer for customer in CUSTOMERS if customer["custno"] == customer_no)
                patch = route.request.post_data_json
                assert set(patch) in ({"custname", "address", "payterm"}, {"is_deleted"})
                was_deleted = existing["is_deleted"]
                existing.update(patch)
                action = (
                    "DELETE" if not was_deleted and existing["is_deleted"]
                    else "RESTORE" if was_deleted and not existing["is_deleted"]
                    else "EDIT"
                )
                existing["stamp"] = f"{action} qa@example.com 2026-12-11 01:01 AM"
                respond_json(route, existing)
            else:
                respond_json(route, {"message": "Unexpected customer request"}, 405)

        def catalog_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return

            table = urlparse(route.request.url).path.rsplit("/", 1)[-1]
            rows = PRODUCTS if table == "product" else PRICEHIST
            query = parse_qs(urlparse(route.request.url).query)
            if route.request.method == "GET":
                expected_columns = (
                    "prodcode,description,unit,is_deleted,stamp"
                    if table == "product"
                    else "effdate,prodcode,unitprice,is_deleted,stamp"
                )
                assert query.get("select") == [expected_columns]
                result = list(rows)
                for column in ("prodcode", "effdate"):
                    filter_value = query.get(column, [""])[0]
                    if filter_value.startswith("eq."):
                        result = [row for row in result if row[column] == filter_value[3:]]
                respond_json(route, result)
            elif route.request.method == "POST":
                payload = route.request.post_data_json
                if table == "product":
                    assert set(payload) == {"description", "unit"}
                    inserted = {
                        **payload,
                        "prodcode": "P00001",
                        "is_deleted": False,
                        "stamp": "ADD qa@example.com 2026-12-11 01:02 AM",
                    }
                    PRODUCTS.append(inserted)
                    if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                        respond_json(route, inserted)
                    else:
                        respond_json(route, [inserted], 201)
                else:
                    assert set(payload) == {"effdate", "prodcode", "unitprice"}
                    inserted = {
                        **payload,
                        "is_deleted": False,
                        "stamp": "ADD qa@example.com 2026-12-11 01:03 AM",
                    }
                    PRICEHIST.append(inserted)
                    respond_json(route, [inserted], 201)
            elif route.request.method == "PATCH":
                matching_rows = list(rows)
                for column in ("prodcode", "effdate"):
                    filter_value = query.get(column, [""])[0]
                    if filter_value.startswith("eq."):
                        matching_rows = [row for row in matching_rows if row[column] == filter_value[3:]]
                patch = route.request.post_data_json
                allowed = {"description", "unit", "is_deleted"} if table == "product" else {"effdate", "unitprice", "is_deleted"}
                assert set(patch).issubset(allowed)
                if table == "product" and patch.get("is_deleted") is True and any(
                    price["prodcode"] == matching_rows[0]["prodcode"] and not price["is_deleted"]
                    for price in PRICEHIST
                ):
                    respond_json(route, {"message": "Cannot delete product row: active related records still exist."}, 400)
                    return
                for row in matching_rows:
                    was_deleted = row["is_deleted"]
                    row.update(patch)
                    action = (
                        "DELETE" if not was_deleted and row["is_deleted"]
                        else "RESTORE" if was_deleted and not row["is_deleted"]
                        else "EDIT"
                    )
                    row["stamp"] = f"{action} qa@example.com 2026-12-11 01:04 AM"
                route.fulfill(status=204, headers=cors_headers())
            else:
                respond_json(route, {"message": "Unexpected catalog request"}, 405)

        def employee_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            query = parse_qs(urlparse(route.request.url).query)
            if route.request.method == "GET":
                assert query.get("select") in (
                    ["empno,lastname,firstname,gender,birthdate,hiredate,sepdate,is_deleted,stamp"],
                    ["empno,lastname,firstname,sepdate,is_deleted"],
                )
                result = list(EMPLOYEES)
                employee_no = query.get("empno", [""])[0]
                if employee_no.startswith("eq."):
                    result = [employee for employee in result if employee["empno"] == employee_no[3:]]
                respond_json(route, result)
            elif route.request.method == "POST":
                payload = route.request.post_data_json
                assert set(payload) == {"lastname", "firstname", "gender", "birthdate", "hiredate", "sepdate"}
                inserted = {
                    **payload,
                    "empno": "00064",
                    "is_deleted": False,
                    "stamp": "ADD qa@example.com 2026-12-11 01:05 AM",
                }
                EMPLOYEES.append(inserted)
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, inserted)
                else:
                    respond_json(route, [inserted], 201)
            elif route.request.method == "PATCH":
                employee_no = query.get("empno", [""])[0].replace("eq.", "")
                employee = next(item for item in EMPLOYEES if item["empno"] == employee_no)
                patch = route.request.post_data_json
                assert set(patch).issubset({
                    "lastname", "firstname", "gender", "birthdate", "hiredate", "sepdate", "is_deleted"
                })
                was_deleted = employee["is_deleted"]
                employee.update(patch)
                action = (
                    "DELETE" if not was_deleted and employee["is_deleted"]
                    else "RESTORE" if was_deleted and not employee["is_deleted"]
                    else "EDIT"
                )
                employee["stamp"] = f"{action} qa@example.com 2026-12-11 01:06 AM"
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, {"empno": employee_no})
                else:
                    route.fulfill(status=204, headers=cors_headers())
            else:
                respond_json(route, {"message": "Unexpected employee request"}, 405)

        def department_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            query = parse_qs(urlparse(route.request.url).query)
            if route.request.method == "GET":
                assert query.get("select") == ["deptcode,deptname,is_deleted,stamp"]
                result = list(DEPARTMENTS)
                department_code = query.get("deptcode", [""])[0]
                if department_code.startswith("eq."):
                    result = [department for department in result if department["deptcode"] == department_code[3:]]
                respond_json(route, result)
            elif route.request.method == "POST":
                payload = route.request.post_data_json
                assert set(payload) == {"deptname"}
                inserted = {
                    **payload,
                    "deptcode": "001",
                    "is_deleted": False,
                    "stamp": "ADD qa@example.com 2026-12-11 01:07 AM",
                }
                DEPARTMENTS.append(inserted)
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, inserted)
                else:
                    respond_json(route, [inserted], 201)
            elif route.request.method == "PATCH":
                department_code = query.get("deptcode", [""])[0].replace("eq.", "")
                department = next(item for item in DEPARTMENTS if item["deptcode"] == department_code)
                patch = route.request.post_data_json
                assert set(patch).issubset({"deptname", "is_deleted"})
                was_deleted = department["is_deleted"]
                department.update(patch)
                action = (
                    "DELETE" if not was_deleted and department["is_deleted"]
                    else "RESTORE" if was_deleted and not department["is_deleted"]
                    else "EDIT"
                )
                department["stamp"] = f"{action} qa@example.com 2026-12-11 01:08 AM"
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, {"deptcode": department_code})
                else:
                    route.fulfill(status=204, headers=cors_headers())
            else:
                respond_json(route, {"message": "Unexpected department request"}, 405)

        def job_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            query = parse_qs(urlparse(route.request.url).query)
            if route.request.method == "GET":
                assert query.get("select") == ["jobcode,jobdesc,is_deleted,stamp"]
                result = list(JOBS)
                job_code = query.get("jobcode", [""])[0]
                if job_code.startswith("eq."):
                    result = [job for job in result if job["jobcode"] == job_code[3:]]
                respond_json(route, result)
            elif route.request.method == "POST":
                payload = route.request.post_data_json
                assert set(payload) == {"jobdesc"}
                inserted = {
                    **payload,
                    "jobcode": "J001",
                    "is_deleted": False,
                    "stamp": "ADD qa@example.com 2026-12-11 01:09 AM",
                }
                JOBS.append(inserted)
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, inserted)
                else:
                    respond_json(route, [inserted], 201)
            elif route.request.method == "PATCH":
                job_code = query.get("jobcode", [""])[0].replace("eq.", "")
                job = next(item for item in JOBS if item["jobcode"] == job_code)
                patch = route.request.post_data_json
                assert set(patch).issubset({"jobdesc", "is_deleted"})
                was_deleted = job["is_deleted"]
                job.update(patch)
                action = (
                    "DELETE" if not was_deleted and job["is_deleted"]
                    else "RESTORE" if was_deleted and not job["is_deleted"]
                    else "EDIT"
                )
                job["stamp"] = f"{action} qa@example.com 2026-12-11 01:10 AM"
                if "application/vnd.pgrst.object+json" in route.request.headers.get("accept", ""):
                    respond_json(route, {"jobcode": job_code})
                else:
                    route.fulfill(status=204, headers=cors_headers())
            else:
                respond_json(route, {"message": "Unexpected job request"}, 405)

        def sales_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return

            path = urlparse(route.request.url).path.rsplit("/", 1)[-1]
            query = parse_qs(urlparse(route.request.url).query)
            if path == "sales" and route.request.method == "GET":
                assert query.get("select") == ["transno,salesdate,custno,empno,is_deleted,stamp"]
                respond_json(route, SALES)
            elif path == "salesdetail" and route.request.method == "GET":
                assert query.get("select") == ["transno,prodcode,quantity,is_deleted,stamp"]
                respond_json(route, SALEDETAILS)
            elif path == "payment" and route.request.method == "GET":
                assert query.get("select") == ["orno,paydate,amount,transno,is_deleted,stamp"]
                respond_json(route, PAYMENTS)
            elif path == "sales" and route.request.method == "PATCH":
                transaction_no = query.get("transno", [""])[0].replace("eq.", "")
                sale = next(item for item in SALES if item["transno"] == transaction_no)
                sale.update(route.request.post_data_json)
                sale["stamp"] = "DELETE qa@example.com 2026-12-11 01:11 AM"
                respond_json(route, sale)
            elif path == "save_sale" and route.request.method == "POST":
                payload = route.request.post_data_json
                assert set(payload) == {"p_transno", "p_salesdate", "p_custno", "p_empno", "p_details"}
                assert payload["p_salesdate"] and payload["p_custno"] and payload["p_empno"]
                transaction_no = payload["p_transno"] or "TR000125"
                sale = next((item for item in SALES if item["transno"] == transaction_no), None)
                if sale is None:
                    sale = {
                        "transno": transaction_no,
                        "is_deleted": False,
                        "stamp": "ADD qa@example.com 2026-12-11 01:12 AM",
                    }
                    SALES.append(sale)
                sale.update({
                    "salesdate": payload["p_salesdate"],
                    "custno": payload["p_custno"],
                    "empno": payload["p_empno"],
                })
                for detail in payload["p_details"]:
                    original_code = detail["original_prodcode"]
                    if original_code and original_code != detail["prodcode"]:
                        old_detail = next(item for item in SALEDETAILS
                                          if item["transno"] == transaction_no and item["prodcode"] == original_code)
                        old_detail["is_deleted"] = True
                    saved_detail = next((item for item in SALEDETAILS
                                         if item["transno"] == transaction_no and item["prodcode"] == detail["prodcode"]), None)
                    if saved_detail is None:
                        saved_detail = {
                            "transno": transaction_no,
                            "prodcode": detail["prodcode"],
                            "stamp": "ADD qa@example.com 2026-12-11 01:12 AM",
                        }
                        SALEDETAILS.append(saved_detail)
                    saved_detail.update({
                        "quantity": detail["quantity"],
                        "is_deleted": detail["is_deleted"],
                    })
                respond_json(route, transaction_no)
            elif path == "record_sale_payment" and route.request.method == "POST":
                payload = route.request.post_data_json
                assert set(payload) == {"p_transno", "p_paydate", "p_amount"}
                receipt_no = f"OR{len(PAYMENTS) + 1:06d}"
                PAYMENTS.append({
                    "orno": receipt_no,
                    "paydate": payload["p_paydate"],
                    "amount": payload["p_amount"],
                    "transno": payload["p_transno"],
                    "is_deleted": False,
                    "stamp": "ADD qa@example.com 2026-12-11 01:13 AM",
                })
                respond_json(route, receipt_no)
            else:
                respond_json(route, {"message": "Unexpected Sales request"}, 405)

        def auth_user_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            respond_json(route, {
                "id": USER_ID,
                "aud": "authenticated",
                "role": "authenticated",
                "email": EMAIL,
                "email_confirmed_at": "2026-01-01T00:00:00Z",
                "app_metadata": {"provider": "email", "providers": ["email"]},
                "user_metadata": {},
            })

        def profile_route(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers=cors_headers())
                return
            respond_json(route, {
                "id": USER_ID,
                "full_name": "QA User",
                "role": "Superadmin",
            })

        page.route("**/auth/v1/token*", auth_route)
        page.route("**/auth/v1/user*", auth_user_route)
        page.route("**/rest/v1/profiles*", profile_route)
        page.route("**/rest/v1/customer*", customer_route)
        page.route("**/rest/v1/product*", catalog_route)
        page.route("**/rest/v1/pricehist*", catalog_route)
        page.route("**/rest/v1/employee*", employee_route)
        page.route("**/rest/v1/department*", department_route)
        page.route("**/rest/v1/job*", job_route)
        page.route("**/rest/v1/sales*", sales_route)
        page.route("**/rest/v1/payment*", sales_route)
        page.route("**/rest/v1/rpc/*", sales_route)
        page.route(
            "**/auth/v1/logout*",
            lambda route: route.fulfill(status=204, headers=cors_headers()),
        )

        page.goto(BASE + "/html/index.html#signin")
        page.evaluate("() => { localStorage.clear(); sessionStorage.clear(); }")
        page.reload()
        page.wait_for_selector("#signin.active")
        assert page.locator(".chip").count() == 0
        assert page.locator("#registerForm").count() == 0

        page.locator("#siEmail").fill(EMAIL)
        page.locator("#siPass").fill(PASSWORD)
        page.locator("#signinForm button[type=submit]").click()
        page.wait_for_selector("#dashboard.active")
        assert page.locator("#dashName").inner_text() == "QA User"
        assert page.locator("#dashRole").inner_text() == "Superadmin"
        assert page.evaluate("() => sessionStorage.getItem('hopeUser') !== null")
        assert page.evaluate("() => Object.keys(sessionStorage).some(key => key.includes('auth-token'))")
        assert not page.evaluate("() => localStorage.getItem('hopeUser')")

        page.reload()
        page.wait_for_selector("#dashboard.active")
        assert page.locator("#dashName").inner_text() == "QA User"

        page.goto(BASE + "/html/customers.html")
        page.wait_for_function(
            "() => document.querySelectorAll('#rows tr').length === 1 || "
            "document.querySelector('#loadError').hidden === false"
        )
        assert page.locator("#loadError").is_hidden()
        assert "Acme Corporation" in page.locator("#rows tr").inner_text()

        page.locator('a[href="#add"]').click()
        page.locator("#fName").fill("Globex Industries")
        page.locator("#fAddr").fill("456 Oak Ave")
        page.locator("#fPay").select_option(label="Net 30")
        page.locator("#custForm button[type=submit]").click()
        page.wait_for_function("() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2")
        customer_row = page.locator("#rows tr").filter(has_text="C0002")
        assert "Globex Industries" in customer_row.inner_text()
        assert CUSTOMERS[1]["payterm"] == "30D"
        assert set(CUSTOMERS[1]) == {"custno", "custname", "address", "payterm", "is_deleted", "stamp"}

        customer_row.locator('a[href^="#edit/"]').click()
        page.locator("#fName").fill("Globex Updated")
        page.locator("#custForm button[type=submit]").click()
        page.wait_for_function("() => document.querySelector('#rows').innerText.includes('Globex Updated')")
        assert CUSTOMERS[1]["custname"] == "Globex Updated"

        page.locator("#rows tr").filter(has_text="C0002").locator('a[href^="#view/"]').click()
        page.locator("#delBtn").click()
        page.locator("#yes").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 1"
        )
        assert CUSTOMERS[1]["is_deleted"] is True
        assert CUSTOMERS[1]["custno"] == "C0002"

        page.locator("#fStatus").select_option("Deleted")
        page.locator("#rows tr").filter(has_text="C0002").locator('a[href^="#view/"]').click()
        page.locator("#restoreBtn").click()
        page.locator("#yes").click()
        page.wait_for_function("() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 0")
        assert CUSTOMERS[1]["is_deleted"] is False
        page.locator("#fStatus").select_option("Active")
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 2")

        page.goto(BASE + "/html/products.html")
        page.wait_for_function(
            "() => document.querySelectorAll('#rows tr').length === 1 || "
            "document.querySelector('#loadError').hidden === false"
        )
        assert page.locator("#loadError").is_hidden()
        assert "Widget" in page.locator("#rows tr").inner_text()
        page.locator('a[href="#add"]').click()
        page.locator("#fName").fill("Test product")
        page.locator("#fUnit").select_option("pc")
        page.locator("#fPrice").fill("12.50")
        page.locator("#fDate").fill("2021-01-01")
        page.locator("#prodForm button[type=submit]").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        created_product = next(item for item in PRODUCTS if item["prodcode"] == "P00001")
        created_price = next(item for item in PRICEHIST if item["prodcode"] == "P00001")
        assert set(created_product) == {"prodcode", "description", "unit", "is_deleted", "stamp"}
        assert set(created_price) == {"effdate", "prodcode", "unitprice", "is_deleted", "stamp"}
        assert created_price["unitprice"] == 12.5

        page.locator("#rows tr").filter(has_text="P00001").locator('a[href^="#view/"]').click()
        page.locator('[data-edit-price="2021-01-01"]').click()
        page.locator("#priceValue").fill("15.75")
        page.locator("#priceForm button[type=submit]").click()
        page.wait_for_function(
            "() => document.querySelector('#detailView').innerText.includes('$15.75')"
        )
        assert created_price["unitprice"] == 15.75
        page.locator('[data-delete-price="2021-01-01"]').click()
        page.wait_for_selector('[data-restore-price="2021-01-01"]')
        assert created_price["is_deleted"] is True
        page.locator('[data-restore-price="2021-01-01"]').click()
        page.wait_for_selector('[data-delete-price="2021-01-01"]')
        assert created_price["is_deleted"] is False

        page.locator("#detailView a[href^='#edit/']").click()
        page.locator("#fName").fill("Test product updated")
        page.locator("#fUnit").select_option("ea")
        page.locator("#prodForm button[type=submit]").click()
        page.wait_for_function("() => document.querySelector('#rows').innerText.includes('Test product updated')")
        assert created_product["unit"] == "ea"
        page.locator("#rows tr").filter(has_text="P00001").locator('a[href^="#view/"]').click()
        page.locator("#deleteProduct").click()
        page.locator("#confirmDeleteProduct").click()
        page.wait_for_function(
            "() => document.querySelector('#detailError').textContent.includes('active related records')"
        )
        page.locator('[data-delete-price="2021-01-01"]').click()
        page.wait_for_selector('[data-restore-price="2021-01-01"]')
        page.locator("#deleteProduct").click()
        page.locator("#confirmDeleteProduct").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        assert created_product["is_deleted"] is True
        page.locator('[data-restore-product="P00001"]').click()
        page.wait_for_function(
            "() => Array.from(document.querySelectorAll('#rows tr')).some(row => "
            "row.innerText.includes('P00001') && row.cells[4].innerText === 'No')"
        )
        assert created_product["is_deleted"] is False
        page.locator("#rows tr").filter(has_text="P00001").locator('a[href^="#view/"]').click()
        page.locator('[data-restore-price="2021-01-01"]').click()
        page.wait_for_selector('[data-delete-price="2021-01-01"]')
        assert created_price["is_deleted"] is False

        page.goto(BASE + "/html/employees.html")
        page.wait_for_function(
            "() => document.querySelectorAll('#rows tr').length === 1 || "
            "document.querySelector('#loadError').hidden === false"
        )
        assert page.locator("#loadError").is_hidden()
        assert "John Smith" in page.locator("#rows tr").inner_text()
        page.locator('a[href="#add"]').click()
        page.locator("#fFirst").fill("Erika")
        page.locator("#fLast").fill("Mendoza")
        page.locator("#fGender").select_option("F")
        page.locator("#fBirth").fill("1995-08-03")
        page.locator("#fHire").fill("2024-01-15")
        page.locator("#employeeForm button[type=submit]").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        created_employee = next(item for item in EMPLOYEES if item["empno"] == "00064")
        assert set(created_employee) == {
            "empno", "lastname", "firstname", "gender", "birthdate",
            "hiredate", "sepdate", "is_deleted", "stamp",
        }
        assert created_employee["gender"] == "F"
        assert created_employee["birthdate"] == "1995-08-03"

        page.locator("#rows tr").filter(has_text="00064").locator('a[href^="#edit/"]').click()
        page.locator("#fFirst").fill("Erika Mae")
        page.locator("#employeeForm button[type=submit]").click()
        page.wait_for_function("() => document.querySelector('#rows').innerText.includes('Erika Mae')")
        assert created_employee["firstname"] == "Erika Mae"

        page.locator("#rows tr").filter(has_text="00064").locator('a[href^="#view/"]').click()
        page.locator("#deleteEmployee").click()
        page.locator("#confirmDelete").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        assert created_employee["is_deleted"] is True
        page.locator("#fStatus").select_option("Deleted")
        page.locator('[data-restore="00064"]').click()
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 0")
        assert created_employee["is_deleted"] is False
        page.locator("#fStatus").select_option("All")
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 2")

        page.goto(BASE + "/html/departments.html")
        page.wait_for_function(
            "() => document.querySelectorAll('#rows tr').length === 1 || "
            "document.querySelector('#loadError').hidden === false"
        )
        assert page.locator("#loadError").is_hidden()
        assert "Accounting" in page.locator("#rows tr").inner_text()
        assert page.locator("#fManager").count() == 0
        assert page.locator("#fLoc").count() == 0
        page.locator('a[href="#add"]').click()
        page.locator("#fName").fill("Research")
        page.locator("#deptForm button[type=submit]").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        created_department = next(item for item in DEPARTMENTS if item["deptcode"] == "001")
        assert set(created_department) == {"deptcode", "deptname", "is_deleted", "stamp"}
        page.locator("#rows tr").filter(has_text="001").locator('a[href^="#edit/"]').click()
        page.locator("#fName").fill("Research Lab")
        page.locator("#deptForm button[type=submit]").click()
        page.wait_for_function("() => document.querySelector('#rows').innerText.includes('Research Lab')")
        assert created_department["deptname"] == "Research Lab"

        page.locator("#rows tr").filter(has_text="001").locator('a[href^="#view/"]').click()
        page.locator("#deleteDepartment").click()
        page.locator("#confirmDeleteDepartment").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        assert created_department["is_deleted"] is True
        page.locator("#fStatus").select_option("Deleted")
        page.locator('[data-restore="001"]').click()
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 0")
        assert created_department["is_deleted"] is False
        page.locator("#fStatus").select_option("All")
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 2")

        page.goto(BASE + "/html/jobs.html")
        page.wait_for_function(
            "() => document.querySelectorAll('#rows tr').length === 1 || "
            "document.querySelector('#loadError').hidden === false"
        )
        assert page.locator("#loadError").is_hidden()
        assert "President" in page.locator("#rows tr").inner_text()
        assert page.locator("#fDepartmentForm").count() == 0
        assert page.locator("#fType").count() == 0
        page.locator('a[href="#add"]').click()
        page.locator("#fTitle").fill("Data Analyst")
        page.locator("#jobForm button[type=submit]").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        created_job = next(item for item in JOBS if item["jobcode"] == "J001")
        assert set(created_job) == {"jobcode", "jobdesc", "is_deleted", "stamp"}
        page.locator("#rows tr").filter(has_text="J001").locator('a[href^="#edit/"]').click()
        page.locator("#fTitle").fill("Data Auditor")
        page.locator("#jobForm button[type=submit]").click()
        page.wait_for_function("() => document.querySelector('#rows').innerText.includes('Data Auditor')")
        assert created_job["jobdesc"] == "Data Auditor"

        page.locator("#rows tr").filter(has_text="J001").locator('a[href^="#view/"]').click()
        page.locator("#deleteJob").click()
        page.locator("#confirmDeleteJob").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 2"
        )
        assert created_job["is_deleted"] is True
        page.locator("#fStatus").select_option("Deleted")
        page.locator('[data-restore="J001"]').click()
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 0")
        assert created_job["is_deleted"] is False
        page.locator("#fStatus").select_option("All")
        page.wait_for_function("() => document.querySelectorAll('#rows tr').length === 2")

        page.goto(BASE + "/html/sales.html")
        page.wait_for_function(
            "() => document.querySelector('#salesLoadError').hidden === false || "
            "document.querySelector('#countText').textContent !== 'Loading sales…'"
        )
        assert page.locator("#salesLoadError").is_hidden()
        page.locator("#newSaleLink").click()
        page.locator("#fDate").fill("2026-03-04")
        page.locator("#fCustomer").select_option("C0001")
        page.locator("#fEmployee").select_option("00001")
        page.locator("#lineRows [data-product]").select_option("AK0001")
        page.locator("#lineRows [data-quantity]").fill("2")
        page.locator("#saveSale").click()
        page.wait_for_function(
            "() => location.hash === '#list' && document.querySelectorAll('#rows tr').length === 1"
        )
        created_sale = next(item for item in SALES if item["transno"] == "TR000125")
        assert set(created_sale) == {"transno", "salesdate", "custno", "empno", "is_deleted", "stamp"}
        assert SALEDETAILS[0]["quantity"] == 2
        assert "9.00" in page.locator("#rows tr").inner_text()

        page.locator('#rows a[href^="#edit/"]').click()
        page.locator("#lineRows [data-quantity]").fill("3")
        page.locator("#saveSale").click()
        page.wait_for_function("() => location.hash === '#list' && document.querySelector('#rows').innerText.includes('13.50')")
        assert SALEDETAILS[0]["quantity"] == 3

        page.locator('#rows a[href^="#edit/"]').click()
        page.locator("#lineRows [data-toggle-line]").click()
        assert page.locator("#lineRows [data-toggle-line]").inner_text() == "Restore"
        page.locator("#saveSale").click()
        page.wait_for_function("() => location.hash === '#list' && document.querySelector('#rows').innerText.includes('0.00')")
        assert SALEDETAILS[0]["is_deleted"] is True

        page.locator('#rows a[href^="#edit/"]').click()
        page.locator("#lineRows [data-toggle-line]").click()
        page.locator("#saveSale").click()
        page.wait_for_function("() => location.hash === '#list' && document.querySelector('#rows').innerText.includes('13.50')")
        assert SALEDETAILS[0]["is_deleted"] is False

        page.locator('#rows a[href^="#payment/"]').click()
        page.locator("#fAmount").fill("5.00")
        page.locator("#savePayment").click()
        page.wait_for_function("() => document.querySelectorAll('#paymentRows tr').length === 1")
        assert PAYMENTS[0]["amount"] == 5
        assert page.locator("#paymentBalance").inner_text() == "$8.50"
        page.locator("#fAmount").fill("9.00")
        page.locator("#savePayment").click()
        assert "cannot exceed" in page.locator("#amountErr").inner_text().lower()

        page.locator("#paymentView a.back").click()
        page.wait_for_function("() => location.hash === '#list'")
        page.locator("#customerBalancesTab").click()
        page.wait_for_function("() => document.querySelectorAll('#customerBalanceRows tr').length > 0")
        assert "$8.50" in page.locator("#customerBalanceRows").inner_text()

        page.locator("#out").click()
        page.wait_for_url("**/html/index.html#signin")
        assert page.evaluate("() => !sessionStorage.getItem('hopeUser')")
        assert page.evaluate("() => !Object.keys(sessionStorage).some(key => key.includes('auth-token'))")

        page.locator("#siEmail").fill(EMAIL)
        page.locator("#siPass").fill("WrongPass1!")
        page.locator("#signinForm button[type=submit]").click()
        page.wait_for_function(
            "() => document.querySelector('#authError').textContent.includes('Invalid login credentials')"
        )
        assert page.locator("#dashboard.active").count() == 0
        assert not errors, "Browser errors: " + "; ".join(errors)

        print("PASS Supabase auth/profile, customer/product/employee/department/job/sales flows, payment balances, session restore, and sign-out")
        context.close()
        browser.close()


if __name__ == "__main__":
    main()
