"""
Sprint 2 smoke test (S2-TST-05): Customers and Products pages.
Run from project root while server runs (`python -m http.server 8000`):
  python tests/smoke/smoke_test_sprint2.py
"""
import sys
import urllib.request
import urllib.error

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
CHECKS = [
    ("html/customers.html", "Add Customer"),
    ("html/customers.html", "Search name, number or contact"),
    ("html/customers.html", "Payment terms"),
    ("html/customers.html", "../js/customers.js"),
    ("html/products.html", "Add Product"),
    ("html/products.html", "Search name, code or SKU"),
    ("html/products.html", "../js/products.js"),
    ("js/customers.js", "hopeCustomers"),
    ("js/customers.js", "Customer name is required."),
    ("js/products.js", "Price history"),
    ("js/products.js", "Add Price"),
    ("js/products.js", "Current price"),
    ("css/app.css", "toast"),
    ("css/products.css", "price"),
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


print("Sprint 2 smoke test against", BASE)
cache = {}
for f, text in CHECKS:
    if f not in cache:
        cache[f] = fetch(f)
    status, body = cache[f]
    record("%s contains '%s'" % (f, text), status == 200 and text.lower() in body.lower(), "HTTP " + str(status))

failed = results.count(False)
print("\n%d passed, %d failed" % (results.count(True), failed))
sys.exit(1 if failed else 0)

# Verified on localhost: http://localhost:8000/html/departments.html#view/D-001
