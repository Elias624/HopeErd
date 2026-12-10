r"""Smoke-test Supabase Auth UI flows with mocked Auth and profile API responses.

Run while the app server is running:
  python tests\smoke\smoke_test_supabase_auth.py http://localhost:8000
"""
import base64
import json
import sys
import time
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
USER_ID = "11111111-2222-4333-8444-555555555555"
EMAIL = "qa@example.com"
PASSWORD = "CorrectPass1!"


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
            body = route.request.post_data_json
            if body.get("password") != PASSWORD:
                route.fulfill(
                    status=400,
                    content_type="application/json",
                    body=json.dumps({"code": "invalid_credentials", "message": "Invalid login credentials"}),
                )
                return

            now = int(time.time())
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({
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
                }),
            )

        page.route("**/auth/v1/token*", auth_route)
        page.route(
            "**/rest/v1/rpc/get_my_app_profile",
            lambda route: route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({
                    "user_id": 17,
                    "email": EMAIL,
                    "first_name": "QA",
                    "last_name": "User",
                    "role": "Superadmin",
                    "rights": ["JOBHIST_VIEW"],
                }),
            ),
        )
        page.route("**/auth/v1/logout*", lambda route: route.fulfill(status=204, body=""))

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

        print("PASS Supabase login, role/profile load, session restore, sign-out, and invalid-password rejection")
        context.close()
        browser.close()


if __name__ == "__main__":
    main()
