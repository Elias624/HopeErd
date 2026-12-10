// ---------- Signed-in user ----------
const sessionUser = sessionStorage.getItem("hopeUser");
const userStorage = sessionUser ? sessionStorage : localStorage;
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
if (user && user.role === "User") {
  user.role = "Admin";
  userStorage.setItem("hopeUser", JSON.stringify(user));
}
const role = String(user && user.role || "").trim().toLowerCase();
const isAdmin = role === "admin" || role === "superadmin";

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () => {
  sessionStorage.removeItem("hopeUser");
  localStorage.removeItem("hopeUser");
  location.href = "index.html#signin";
};
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(el => el.hidden = true);

// ---------- Sample data ----------
const SEED = [
  { no: "D-001", name: "Administration", manager: "Lisa Park", location: "Main Office", description: "Administrative operations and employee support.", status: "Active", created: "2026-10-01" },
  { no: "D-002", name: "Finance", manager: "Michael Chen", location: "Main Office", description: "Accounting, budgeting and financial reporting.", status: "Active", created: "2026-10-01" },
  { no: "D-003", name: "Operations", manager: "Rina Santos", location: "Warehouse 1", description: "Day-to-day operational planning and coordination.", status: "Active", created: "2026-10-02" },
  { no: "D-004", name: "Sales", manager: "Alex Rivera", location: "Metro Branch", description: "Customer sales and account management.", status: "Active", created: "2026-10-02" },
  { no: "D-005", name: "Information Technology", manager: "Noah Reyes", location: "Main Office", description: "Systems, infrastructure and technical support.", status: "Inactive", created: "2026-10-03" },
];

let departments;
try { departments = JSON.parse(localStorage.getItem("hopeDepartments")) || SEED; } catch { departments = SEED; }
let auditSnapshot = HopeAudit.clone(departments);
const save = () => {
  try {
    localStorage.setItem("hopeDepartments", JSON.stringify(departments));
  } catch (error) {
    HopeAudit.reportFailure("Unable to save departments in this browser.", error);
    return false;
  }
  const logged = HopeAudit.recordCollectionChanges("department", auditSnapshot, departments, department => department.no);
  auditSnapshot = HopeAudit.clone(departments);
  return logged;
};

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const toast = msg => { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3500); };

function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(v => $(v).hidden = true);
  const d = departments.find(x => x.no === id);
  if ((page === "add" || page === "edit") && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can add or edit departments.");
    return;
  }
  if (page === "view" && d) showDetail(d);
  else if (page === "add") showForm(null);
  else if (page === "edit" && d) showForm(d);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

if (new URLSearchParams(location.search).get("page") === "add") {
  history.replaceState(null, "", `${location.pathname}#add`);
}

function updateLocations() {
  const current = $("fLocation").value;
  const locations = [...new Set(departments.map(d => d.location).filter(Boolean))].sort();
  $("fLocation").innerHTML = `<option value="All">Location: All</option>${locations.map(v => `<option>${esc(v)}</option>`).join("")}`;
  if (locations.includes(current)) $("fLocation").value = current;
}

function nextDepartmentNo() {
  const maxNo = Math.max(0, ...departments.map(d => Number(d.no.slice(2)) || 0));
  return `D-${String(maxNo + 1).padStart(3, "0")}`;
}

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Human Resources";
  $("pageTitle").textContent = "Departments";
  updateLocations();

  const q = $("q").value.trim().toLowerCase();
  const st = $("fStatus").value;
  const location = $("fLocation").value;
  const sort = $("fSort").value;
  let list = departments.filter(d =>
    (isAdmin ? (st === "All" || d.status === st) : d.status === "Active") &&
    (location === "All" || d.location === location) &&
    (!q || [d.name, d.no, d.manager, d.location].some(v => String(v).toLowerCase().includes(q))));

  list.sort((a, b) => sort === "za"
    ? b.name.localeCompare(a.name)
    : sort === "no"
      ? a.no.localeCompare(b.no)
      : a.name.localeCompare(b.name));

  $("rows").innerHTML = list.map(d => `<tr>
    <td>${esc(d.no)}</td>
    <td><b>${esc(d.name)}</b></td>
    <td>${esc(d.manager) || "—"}</td>
    <td>${esc(d.location) || "—"}</td>
    <td><span class="tag ${d.status}">${d.status}</span></td>
    <td><a class="btn btn-light sm" href="#view/${d.no}">View</a>
      ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${d.no}">Edit</a>` : ""}</td>
  </tr>`).join("");

  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = q ? `No departments match “${q}”` : "No departments found";
  $("totalCount").textContent = departments.length;
  $("countText").textContent = `Showing ${list.length} of ${departments.length} departments`;
  $("clear").hidden = !(q || st !== "All" || location !== "All");
}

["q", "fStatus", "fLocation", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fStatus").value = "All";
  $("fLocation").value = "All";
  $("fSort").value = "az";
  showList();
};

function showDetail(d) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Human Resources › Departments › ${d.no}`;
  $("pageTitle").textContent = "Department Details";
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to departments</a>
    <div class="head">
      <div><h2>${esc(d.name)} <span class="tag ${d.status}">${d.status}</span></h2>
      <p class="sub">${d.no} · Created ${d.created}</p></div>
      ${isAdmin ? `<div><a class="btn btn-light" href="#edit/${d.no}">Edit</a> <button class="btn danger" id="delBtn">Delete</button></div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <div class="panel">
      <h3>Department information</h3>
      <dl class="kv">
        <dt>Department no.</dt><dd>${esc(d.no)}</dd>
        <dt>Department name</dt><dd>${esc(d.name)}</dd>
        <dt>Department manager</dt><dd>${esc(d.manager) || "—"}</dd>
        <dt>Location</dt><dd>${esc(d.location) || "—"}</dd>
        <dt>Description</dt><dd>${esc(d.description) || "—"}</dd>
      </dl>
    </div>`;

  const del = $("delBtn");
  if (del) del.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm"><b>Delete ${esc(d.name)}?</b><p>This removes the department. This cannot be undone.</p>
      <button class="btn danger" id="yes">Yes, delete</button><button class="btn btn-light" id="no">Cancel</button></div>`;
    $("no").onclick = () => $("confirmBox").innerHTML = "";
    $("yes").onclick = () => {
      departments = departments.filter(x => x.no !== d.no);
      save();
      location.hash = "#list";
      toast(`${d.name} was deleted.`);
    };
  };
}

let editing = null;
function showForm(d) {
  editing = d;
  $("formView").hidden = false;
  const nextNo = nextDepartmentNo();
  $("crumb").textContent = d ? `Human Resources › Departments › Edit ${d.no}` : "Human Resources › Add Department";
  $("pageTitle").textContent = d ? "Edit Department" : "Add Department";
  $("formTitle").textContent = d ? "Edit Department" : "Add Department";
  $("formSub").textContent = d ? `${d.no} · ${d.name} · Update the details below.` : "Enter department details. Fields marked * are required.";
  $("fNo").value = d ? d.no : nextNo;
  $("noHint").textContent = d ? "Cannot be changed" : "Auto-generated and incremented on save";
  $("fName").value = d?.name || "";
  $("fManager").value = d?.manager || "";
  $("fLoc").value = d?.location || "";
  $("fDesc").value = d?.description || "";
  $("fStat").value = d?.status || "Active";
  ["nameErr", "locationErr", "summary"].forEach(id => $(id).textContent = "");
  $("fName").focus();
}

$("deptForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("fName").value.trim();
  const location = $("fLoc").value.trim();
  $("nameErr").textContent = name ? "" : "Department name is required.";
  $("locationErr").textContent = location ? "" : "Department location is required.";
  const count = (!name ? 1 : 0) + (!location ? 1 : 0);
  $("summary").textContent = count ? `Please fix ${count} field${count > 1 ? "s" : ""} before saving.` : "";
  if (!name || !location) return;

  const duplicate = departments.find(d => d.name.toLowerCase() === name.toLowerCase() && d !== editing);
  if (duplicate) {
    $("nameErr").textContent = `Department name is already used by ${duplicate.no}.`;
    $("summary").textContent = "Please fix 1 field before saving.";
    return;
  }

  const data = {
    name,
    manager: $("fManager").value.trim(),
    location,
    description: $("fDesc").value.trim(),
    status: $("fStat").value,
  };
  if (editing) Object.assign(editing, data);
  else departments.push({
    no: nextDepartmentNo(),
    created: new Date().toISOString().slice(0, 10),
    ...data,
  });
  save();
  location.hash = "#list";
  toast(editing ? `${name} was updated.` : `${name} was added.`);
});

route();
