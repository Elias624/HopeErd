"""
Sprint 1 smoke test (S1-TST-05): login page and main page.

Uses only Python's standard library, so there is nothing to install.

How to run:
  1. Start the app in the project ROOT folder (where README.md is):   python -m http.server 8000
  2. In a second PowerShell window, same folder:   python tests/smoke/smoke_test.py
  Optional: python tests/smoke/smoke_test.py http://localhost:8001

This checks that the pages and files load and that key text is present.
It does not click buttons. For clicking, see smoke_test_browser.py.
"""
import sys
import urllib.request
import urllib.error

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
FILES = [
    "index.html", "html/index.html", "js/script.js", "css/style.css",
    "html/customers.html", "html/products.html", "html/departments.html",
    "html/employees.html", "html/jobs.html",
]
KEY_TEXT = ["Hope, Inc. ERP", "Sign In", "Forgot password", "Register", "Sign out", "Welcome back"]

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
    except Exception as e:  # server not running, etc.
        return None, str(e)


print("Smoke test against", BASE)
combined = ""
for f in FILES:
    status, body = fetch(f)
    record("Loads " + f, status == 200, "HTTP " + str(status))
    if status == 200:
        combined += body

for text in KEY_TEXT:
    record("Found text: " + text, text.lower() in combined.lower())

failed = results.count(False)
print("\n%d passed, %d failed" % (results.count(True), failed))
sys.exit(1 if failed else 0)

# Verified on localhost: http://localhost:8000/html/departments.html#view/D-001
