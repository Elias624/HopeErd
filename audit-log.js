const sessionUser = sessionStorage.getItem("hopeUser");
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user || String(user.role || "").trim().toLowerCase() !== "superadmin") {
  location.href = "index.html#dashboard";
} else {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
  }[char]));
  const pageSize = 50;
  let page = 0;
  let entries = [];

  $("role").textContent = user.role;
  $("uname").textContent = user.name || user.email || "";
  $("out").onclick = () =>
    HopeSupabase.signOutAndRedirect("index.html#signin", $("out"));

  function dateValue(value) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? String(value || "—")
      : new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(parsed);
  }

  function dateKey(value) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value || "").slice(0, 10);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(parsed);
    const part = type => parts.find(item => item.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  function filteredEntries() {
    const query = $("q").value.trim().toLowerCase();
    const table = $("tableFilter").value;
    const action = $("actionFilter").value;
    const from = $("fromDate").value;
    const to = $("toDate").value;
    return entries.filter(entry => {
      const entryDate = dateKey(entry.actionAt);
      const searchable = [
        entry.auditId, entry.actionBy, entry.tableName, entry.action, entry.recordKey,
        JSON.stringify(entry.oldValues), JSON.stringify(entry.newValues),
      ].join(" ").toLowerCase();
      return (!query || searchable.includes(query)) &&
        (!table || entry.tableName === table) &&
        (!action || entry.action === action) &&
        (!from || entryDate >= from) &&
        (!to || entryDate <= to);
    }).sort((a, b) =>
      String(b.actionAt || "").localeCompare(String(a.actionAt || "")) ||
      Number(b.auditId) - Number(a.auditId));
  }

  function render() {
    const filtered = filteredEntries();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    $("rows").innerHTML = visible.map(entry => {
      const oldValues = entry.oldValues == null ? "—" : JSON.stringify(entry.oldValues, null, 2);
      const newValues = entry.newValues == null ? "—" : JSON.stringify(entry.newValues, null, 2);
      return `<tr>
        <td>${esc(entry.auditId)}</td>
        <td>${esc(dateValue(entry.actionAt))}</td>
        <td>${esc(entry.actionBy || "—")}</td>
        <td>${esc(entry.tableName || "—")}</td>
        <td><span class="tag ${esc(entry.action)}">${esc(entry.action)}</span></td>
        <td>${esc(entry.recordKey || "—")}</td>
        <td><details><summary>View changes</summary><div class="audit-values">
          <section><b>Before</b><pre>${esc(oldValues)}</pre></section>
          <section><b>After</b><pre>${esc(newValues)}</pre></section>
        </div></details></td>
      </tr>`;
    }).join("");
    $("countText").textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} entries`;
    $("empty").hidden = filtered.length > 0;
    $("emptyTitle").textContent = entries.length ? "No matching audit entries" : "No audit entries yet";
    $("emptyText").textContent = entries.length
      ? "Try changing or clearing the filters."
      : "Changes made in supported browser modules will appear here.";
    $("pageText").textContent = `Page ${page + 1} of ${pageCount}`;
    $("previous").disabled = page === 0;
    $("next").disabled = page >= pageCount - 1;
    $("clear").hidden = !($("q").value || $("tableFilter").value || $("actionFilter").value || $("fromDate").value || $("toDate").value);
  }

  function load() {
    try {
      entries = window.HopeAudit.read();
      $("loadError").hidden = true;
      $("tableFilter").innerHTML = `<option value="">All tables</option>${[...new Set(entries.map(entry => entry.tableName).filter(Boolean))]
        .sort().map(table => `<option value="${esc(table)}">${esc(table)}</option>`).join("")}`;
      render();
    } catch (error) {
      $("loadError").textContent = `Unable to read the browser audit log: ${error.message}`;
      $("loadError").hidden = false;
      $("rows").innerHTML = "";
      $("empty").hidden = true;
      $("countText").textContent = "Audit log unavailable";
    }
  }

  ["q", "tableFilter", "actionFilter", "fromDate", "toDate"].forEach(id => {
    $(id).addEventListener(id === "q" ? "input" : "change", () => { page = 0; render(); });
  });
  $("clear").addEventListener("click", () => {
    $("q").value = "";
    $("tableFilter").value = "";
    $("actionFilter").value = "";
    $("fromDate").value = "";
    $("toDate").value = "";
    page = 0;
    render();
  });
  $("previous").addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
  $("next").addEventListener("click", () => { page += 1; render(); });

  load();
}
