#!/usr/bin/env python3
"""
Sprint 3 Automated Regression & Smoke Suite (S3-TST-05)
Covers Sprint 1, Sprint 2, and Sprint 3 endpoints and UI routes on HopeErd.

Usage:
    python tests/regression/regression_sprint1_2_3.py [base_url]
Default base_url: http://localhost:8000
"""

import sys
import urllib.request
import urllib.error
import json

BASE_URL = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:8000"

PAGES_TO_CHECK = [
    # Sprint 1
    "/",
    "/login.html",
    "/departments.html",
    "/users.html",
    # Sprint 2
    "/customers.html",
    "/products.html",
    # Sprint 3
    "/jobs.html",
    "/employees.html",
]

API_ENDPOINTS_TO_CHECK = [
    "/api/departments",
    "/api/customers",
    "/api/products",
    "/api/jobs",
    "/api/employees",
]


def check_url(path):
    url = f"{BASE_URL}{path}"
    req = urllib.request.Request(url, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            body = resp.read().decode("utf-8", errors="ignore")
            return resp.status, body
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", errors="ignore")
    except Exception as e:
        return 0, str(e)


def run_suite():
    print(f"=== HopeErd Sprint 1-3 Regression Suite ({BASE_URL}) ===\n")
    failures = 0

    print("[1/3] Checking HTML Pages (Sprints 1, 2, 3)...")
    for page in PAGES_TO_CHECK:
        status, body = check_url(page)
        if status == 200 and len(body) > 100:
            print(f"  [PASS] {page} -> HTTP {status}")
        else:
            print(f"  [FAIL] {page} -> HTTP {status}")
            failures += 1

    print("\n[2/3] Checking Core REST API Endpoints...")
    for endpoint in API_ENDPOINTS_TO_CHECK:
        status, body = check_url(endpoint)
        if status in (200, 401, 403):
            print(f"  [PASS] {endpoint} -> HTTP {status}")
        else:
            print(f"  [FAIL] {endpoint} -> HTTP {status} ({body[:120]})")
            failures += 1

    print("\n[3/3] Checking Sprint 1 Role Badge Regression on departments.html...")
    status, html = check_url("/departments.html")
    if status == 200:
        if "role-badge" in html or "user-role" in html:
            print("  [PASS] Role badge element found on departments.html")
        else:
            print("  [WARN] Role badge markup missing on departments.html (Sprint 1 regression)")
            failures += 1

    print(f"\n=== Regression Complete: {failures} failure(s) detected ===")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    run_suite()
