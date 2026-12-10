"""
Sprint 1 regression test (S2-TST-05): repeats Sprint 1 browser checks on Sprint 2 build.
Setup: pip install playwright && python -m playwright install chromium
Run:   python tests/regression/regression_sprint1_browser.py
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
rows = []


def rec(tid, s1, ok, note=""):
    rows.append((tid, s1, "Pass" if ok else "Fail", note))


def fresh(browser):
    ctx = browser.new_context(viewport={"width": 1280, "height": 800})
    pg = ctx.new_page()
    pg.goto(BASE + "/html/index.html#signin")
    return ctx, pg


def sign_in_role(pg, role):
    pg.click('.chip[data-role="%s"]' % role)
    pg.wait_for_selector("#dashboard.active")


def form_sign_in(pg, email, pw):
    pg.fill("#siEmail", email)
    pg.fill("#siPass", pw)
    pg.click("#signinForm button[type=submit]")
    pg.wait_for_timeout(300)


def on_dashboard(pg):
    return pg.locator("#dashboard.active").count() > 0


def register(pg, first, last, email, pw, confirm=None):
    pg.goto(BASE + "/html/index.html#register")
    pg.fill("#rgFirst", first)
    pg.fill("#rgLast", last)
    pg.fill("#rgEmail", email)
    pg.fill("#rgPass", pw)
    pg.fill("#rgConfirm", pw if confirm is None else confirm)
    pg.click("#registerForm button[type=submit]")
    pg.wait_for_timeout(300)


with sync_playwright() as p:
    b = p.chromium.launch()

    ctx, pg = fresh(b); register(pg, "Cass", "Test", "test1@example.com", "Passw0rd!")
    rec("REG-01", "Fail", not on_dashboard(pg), "valid register should be pending"); ctx.close()
    ctx, pg = fresh(b); register(pg, "", "", "a@b.com", "Passw0rd!")
    rec("REG-02", "Pass", not on_dashboard(pg)); ctx.close()
    ctx, pg = fresh(b); register(pg, "A", "B", "abc", "Passw0rd!")
    rec("REG-03", "Pass", not on_dashboard(pg)); ctx.close()
    ctx, pg = fresh(b); register(pg, "A", "B", "x@y.com", "Passw0rd!"); pg.evaluate("sessionStorage.clear()")
    register(pg, "A", "B", "x@y.com", "Passw0rd!")
    rec("REG-04", "Fail", not on_dashboard(pg), "duplicate email should be rejected"); ctx.close()
    ctx, pg = fresh(b); register(pg, "A", "B", "x@y.com", "short")
    rec("REG-05", "Pass", not on_dashboard(pg)); ctx.close()
    ctx, pg = fresh(b); register(pg, "A", "B", "x@y.com", "Passw0rd!", "Different1!")
    rec("REG-06", "Pass", not on_dashboard(pg)); ctx.close()

    ctx, pg = fresh(b); form_sign_in(pg, "test1@example.com", "Passw0rd!")
    rec("LOG-01", "Pass", on_dashboard(pg)); ctx.close()
    ctx, pg = fresh(b); form_sign_in(pg, "test1@example.com", "totally-wrong")
    rec("LOG-02", "Fail", not on_dashboard(pg), "wrong password should be rejected"); ctx.close()
    ctx, pg = fresh(b); form_sign_in(pg, "nobody@example.com", "whatever1")
    rec("LOG-03", "Fail", not on_dashboard(pg), "unregistered email should be rejected"); ctx.close()
    ctx, pg = fresh(b); form_sign_in(pg, "", "")
    rec("LOG-04", "Pass", pg.inner_text("#siEmailErr") != "" and pg.inner_text("#siPassErr") != ""); ctx.close()
    ctx, pg = fresh(b); form_sign_in(pg, "test123", "x")
    rec("LOG-04b", "Pass", "valid email" in pg.inner_text("#siEmailErr")); ctx.close()
    ctx, pg = fresh(b); register(pg, "Pen", "Ding", "pending@example.com", "Passw0rd!"); pg.click("#signOut"); pg.wait_for_timeout(200)
    form_sign_in(pg, "pending@example.com", "Passw0rd!")
    rec("LOG-05", "Fail", not on_dashboard(pg), "pending user should not sign in"); ctx.close()
    ctx, pg = fresh(b); sign_in_role(pg, "Admin"); pg.click("#signOut"); pg.wait_for_timeout(300)
    rec("LOG-07", "Pass", pg.locator("#signin.active").count() > 0)
    pg.go_back(); pg.wait_for_timeout(300)
    rec("LOG-08", "Pass", not on_dashboard(pg)); ctx.close()
    ctx, pg = fresh(b); pg.goto(BASE + "/html/index.html#dashboard"); pg.wait_for_timeout(300)
    rec("LOG-09", "Pass", pg.locator("#signin.active").count() > 0); ctx.close()
    ctx, pg = fresh(b); register(pg, "Cass", "Test", "test1@example.com", "Passw0rd!")
    n1 = pg.inner_text("#dashName"); pg.click("#signOut"); pg.wait_for_timeout(200)
    form_sign_in(pg, "test1@example.com", "Passw0rd!"); n2 = pg.inner_text("#dashName")
    rec("LOG-10", "Fail", n1 == n2, "register name '%s' vs sign-in name '%s'" % (n1, n2)); ctx.close()

    ctx, pg = fresh(b); pg.goto(BASE + "/html/index.html#reset"); pg.fill("#rsEmail", "nobody@example.com")
    pg.click("#resetForm button[type=submit]"); pg.wait_for_timeout(200)
    sent_unreg = "sent" in pg.inner_text("#sent").lower() or "secure reset link" in pg.inner_text("#sent").lower()
    rec("PWD-03", "Pass", sent_unreg, "same message for an unregistered email"); ctx.close()

    tiles = {}
    for role in ("Superadmin", "Admin", "User"):
        ctx, pg = fresh(b); sign_in_role(pg, role)
        tiles[role] = pg.locator("#moduleGrid .mod").count()
        if role == "User":
            um = pg.locator("#moduleGrid .mod", has_text="User Management").count() > 0
            rec("UM-13", "Fail", not um, "User Management tile should be hidden from User")
        if role == "Admin":
            url0 = pg.url; pg.locator("#moduleGrid .mod", has_text="User Management").click(); pg.wait_for_timeout(300)
            built = pg.url != url0
            rows.append(("UM-01", "Blocked", "Pass" if built else "Blocked", "User Management tile opens a screen" if built else "tile still opens nothing; screen not built"))
        ctx.close()
    rec("PERM-01", "Pass", tiles["Superadmin"] == 6)
    rec("PERM-02", "Fail", tiles["Admin"] < 6, "Admin should see only tiles that match rights (sees %d)" % tiles["Admin"])
    rec("PERM-03", "Fail", tiles["User"] < 6, "User should see only tiles that match rights (sees %d)" % tiles["User"])

    ctx, pg = fresh(b); pg.goto(BASE + "/html/customers.html"); pg.wait_for_timeout(400)
    rec("PERM-04", "Pass", "index.html" in pg.url); ctx.close()

    for tid, page, sel in (("PERM-05", "customers", "a:has-text('Add Customer')"), ("PERM-06", "products", "a:has-text('Add Product')")):
        ctx, pg = fresh(b); sign_in_role(pg, "User"); pg.goto(BASE + "/html/%s.html" % page); pg.wait_for_selector("#rows")
        vis = pg.locator(sel + ":visible").count() > 0
        rec(tid, "Pass", not vis, "User should not see the Add button (visible: %s)" % vis); ctx.close()

    ctx, pg = fresh(b); sign_in_role(pg, "User"); pg.goto(BASE + "/html/departments.html"); pg.wait_for_timeout(400)
    rec("PERM-07", "Fail", pg.inner_text("#role") == "User", "badge on Departments: %s" % pg.inner_text("#role")); ctx.close()

    ctx, pg = fresh(b); sign_in_role(pg, "User"); pg.goto(BASE + "/html/customers.html")
    pg.evaluate("() => { const u = JSON.parse(sessionStorage.getItem('hopeUser')); u.role = 'Superadmin'; sessionStorage.setItem('hopeUser', JSON.stringify(u)); }")
    pg.reload(); pg.wait_for_selector("#rows")
    rec("PERM-08", "Fail", pg.inner_text("#role") != "Superadmin", "role edited in browser storage is trusted: badge %s" % pg.inner_text("#role")); ctx.close()
    b.close()

root = os.getcwd()


def first_line(path):
    try:
        with open(os.path.join(root, path), encoding="utf-8") as f:
            return f.readline().strip()
    except OSError:
        return ""


rows.append(("BUG-001", "Fail", "Pass" if first_line("migrations/002_audit_trail_and_soft_delete.sql").startswith("--") else "Fail", "line 1 of migration 002 starts with '--'"))
rows.append(("BUG-010", "Fail", "Pass" if os.path.isdir(os.path.join(root, "tests", "sql")) or any(f.endswith(".sql") for f in os.listdir(os.path.join(root, "tests")) if os.path.isfile(os.path.join(root, "tests", f))) else "Fail", "run_migrations.py --test needs SQL test files in tests/"))

print("%-8s %-9s %-9s %-8s %s" % ("ID", "Sprint 1", "Sprint 2", "Change", "Note"))
changed = 0
for tid, s1, s2, note in rows:
    same = (s1 == s2)
    if not same:
        changed += 1
    print("%-8s %-9s %-9s %-8s %s" % (tid, s1, s2, "SAME" if same else "CHANGED", note))
print("\n%d tests: %d same as Sprint 1, %d changed" % (len(rows), len(rows) - changed, changed))
sys.exit(1 if changed else 0)
