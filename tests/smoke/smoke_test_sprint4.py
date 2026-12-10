"""
Sprint 4 smoke and full regression test (S4-TST-05):
Verifies Sprint 1-3 core routes plus Sprint 4 Sales, Payments, Customer Balances, and Audit Log assets.
Run from project root while server runs (`python -m http.server 8000`):
  python tests/smoke/smoke_test_sprint4.py
"""
import sys
import urllib.request
import urllib.error

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")

CHECKS = [
    # Sprint 1-3 Regression Pages
    ("index.html", "Hope, Inc. ERP"),
    ("html/index.html", "Sign In"),
    ("html/customers.html", "Customers"),
    ("html/products.html", "Products"),
    ("html/departments.html", "Departments"),
    ("html/employees.html", "Employees"),
    ("html/jobs.html", "Jobs"),
    # Sprint 4 Sales & Payments UI
    ("html/sales.html", "+ New Sale"),
    ("html/sales.html", "Customer balances"),
    ("html/sales.html", "Record payment"),
    ("html/sales.html", "../js/sales.js"),
    ("js/sales.js", "productPriceAsOf"),
    ("js/sales.js", "customerFinancials"),
    ("js/sales.js", "SALE_ADD"),
    ("css/sales.css", "payment"),
    # Sprint 4 Audit Log UI
    ("html/audit-log.html", "Audit Log"),
    ("html/audit-log.html", "../js/audit-log.js"),
    ("js/audit-log.js", "Asia/Manila"),
    ("js/audit.js", "HopeAudit"),
    ("css/audit.css", "audit"),
]

results = []


def record(name, ok, detail=""):
    results.append(ok)
    print(("PASS  " if ok else "FAIL  ") + name + (" - " + detail if detail else ""))


def fetch(path):
    try:
        with urllib.request.urlopen(BASE + "/" + path, timeout=10) as r:
            return r.status, r.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:
        return None, str(e)


print("Sprint 4 smoke & regression test against", BASE)
cache = {}
for path, text in CHECKS:
    if path not in cache:
        cache[path] = fetch(path)
    status, body = cache[path]
    ok = status == 200 and text.lower() in body.lower()
    record(f"{path} contains '{text}'", ok, f"HTTP {status}")

failed = results.count(False)
print(f"\n{results.count(True)} passed, {failed} failed")
sys.exit(1 if failed else 0)
