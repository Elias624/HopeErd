"""
Sprint 1 browser smoke test (S1-TST-05, optional): clicks through login.

One-time setup:
  pip install playwright
  python -m playwright install chromium

Run (server must be running):  python tests/smoke/smoke_test_browser.py
Uses the field ids from html/index.html (siEmail, siPass, siEmailErr).
"""
import sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
results = []


def record(name, ok):
    results.append(ok)
    print(("PASS  " if ok else "FAIL  ") + name)


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()

    page.goto(BASE + "/html/index.html#signin")
    record("Sign-in page shows Sign In button", page.get_by_role("button", name="Sign In").is_visible())

    page.get_by_role("button", name="Sign In").click()
    record("Empty form shows an email error", page.locator("#siEmailErr").inner_text() != "")

    page.locator("#siEmail").fill("notregistered@example.com")
    page.locator("#siPass").fill("wrongpassword")
    page.get_by_role("button", name="Sign In").click()
    page.wait_for_timeout(500)
    # Expected: unregistered account is rejected. Known bug BUG-002 makes this FAIL today.
    record("Unregistered account is rejected", "#dashboard" not in page.url)

    browser.close()

failed = results.count(False)
print("\n%d passed, %d failed" % (results.count(True), failed))
sys.exit(1 if failed else 0)
