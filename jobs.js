// ---------- Signed-in user ----------
const user = JSON.parse(sessionStorage.getItem("hopeUser") || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const isAdmin = user && (user.role === "Admin" || user.role === "Superadmin");

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(el => el.hidden = true);

// ---------- Sample data ----------
const SEED = [
  { no: "J-001", title: "Administrative Specialist", department: "Administration", type: "Full-time", minSalary: 42000, maxSalary: 58000, description: "Supports office operations, records and employee administration.", status: "Active", created: "2026-10-01" },
  { no: "J-002", title: "Accountant", department: "Finance", type: "Full-time", minSalary: 48000, maxSalary: 65000, description: "Maintains financial records and prepares reports.", status: "Active", created: "2026-10-01" },
  { no: "J-003", title: "Operations Supervisor", department: "Operations", type: "Full-time", minSalary: 55000, maxSalary: 72000, description: "Coordinates daily operations and warehouse activities.", status: "Active", created: "2026-10-02" },
  { no: "J-004", title: "Sales Representative", department: "Sales", type: "Full-time", minSalary: 38000, maxSalary: 60000, description: "Develops accounts and manages customer relationships.", status: "Active", created: "2026-10-02" },
  { no: "J-005", title: "IT Support Technician", department: "Information Technology", type: "Contract", minSalary: 40000, maxSalary: 52000, description: "Provides systems and end-user technical support.", status: "Inactive", created: "2026-10-03" },
];

let jobs;
try { jobs = JSON.parse(localStorage.getItem("hopeJobs")) || SEED; } catch { jobs = SEED; }
let departments = [];
try { departments = JSON.parse(localStorage.getItem("hopeDepartments")) || []; } catch { departments = []; }
let auditSnapshot = HopeAudit.clone(jobs);
const save = () => {
  try {
    localStorage.setItem("hopeJobs", JSON.stringify(jobs));
  } catch (error) {
    HopeAudit.reportFailure("Unable to save jobs in this browser.", error);
    return false;
  }
  const logged = HopeAudit.recordCollectionChanges("job", auditSnapshot, jobs, job => job.no);
  auditSnapshot = HopeAudit.clone(jobs);
  return logged;
};

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => n === null || n === undefined || n === "" ? "—" : "$" + Number(n).toLocaleString();
const toast = msg => { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3500); };

function departmentNames() {
  const names = departments.map(d => d.name).filter(Boolean);
  jobs.forEach(j => { if (j.department) names.push(j.department); });
  return [...new Set(names)].sort();
}

function updateDepartmentOptions() {
  const currentFilter = $("fDepartment").value;
  const names = departmentNames();
  $("fDepartment").innerHTML = `<option value="All">Department: All</option>${names.map(v => `<option>${esc(v)}</option>`).join("")}`;
  if (names.includes(currentFilter)) $("fDepartment").value = currentFilter;

  const currentForm = $("fDepartmentForm").dataset.current || $("fDepartmentForm").value;
  $("fDepartmentForm").innerHTML = `<option value="">Select department</option>${names.map(v => `<option>${esc(v)}</option>`).join("")}`;
  if (names.includes(currentForm)) $("fDepartmentForm").value = currentForm;
}

function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(v => $(v).hidden = true);
  updateDepartmentOptions();
  const j = jobs.find(x => x.no === id);
  if ((page === "add" || page === "edit") && !isAdmin) return (location.hash = "#list");
  if (page === "view" && j) showDetail(j);
  else if (page === "add") showForm(null);
  else if (page === "edit" && j) showForm(j);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Human Resources";
  $("pageTitle").textContent = "Jobs";
  updateDepartmentOptions();

  const q = $("q").value.trim().toLowerCase();
  const department = $("fDepartment").value;
  const status = $("fStatus").value;
  const sort = $("fSort").value;
  let list = jobs.filter(j =>
    (isAdmin ? (status === "All" || j.status === status) : j.status === "Active") &&
    (department === "All" || j.department === department) &&
    (!q || [j.title, j.no, j.department, j.type].some(v => String(v).toLowerCase().includes(q))));

  list.sort((a, b) => sort === "za"
    ? b.title.localeCompare(a.title)
    : sort === "no"
      ? a.no.localeCompare(b.no)
      : a.title.localeCompare(b.title));

  $("rows").innerHTML = list.map(j => `<tr>
    <td>${esc(j.no)}</td>
    <td><b>${esc(j.title)}</b></td>
    <td>${esc(j.department) || "—"}</td>
    <td>${esc(j.type) || "—"}</td>
    <td class="salary">${money(j.minSalary)} – ${money(j.maxSalary)}</td>
    <td><span class="tag ${j.status}">${j.status}</span></td>
    <td><a class="btn btn-light sm" href="#view/${j.no}">View</a>
      ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${j.no}">Edit</a>` : ""}</td>
  </tr>`).join("");

  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = q ? `No jobs match “${q}”` : "No jobs found";
  $("countText").textContent = `Showing ${list.length} of ${jobs.length} jobs`;
  $("clear").hidden = !(q || department !== "All" || status !== "All");
}

["q", "fDepartment", "fStatus", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fDepartment").value = "All";
  $("fStatus").value = "All";
  $("fSort").value = "az";
  showList();
};

function showDetail(j) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Human Resources › Jobs › ${j.no}`;
  $("pageTitle").textContent = "Job Details";
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to jobs</a>
    <div class="head">
      <div><h2>${esc(j.title)} <span class="tag ${j.status}">${j.status}</span></h2>
      <p class="sub">${j.no} · Created ${j.created}</p></div>
      ${isAdmin ? `<div><a class="btn btn-light" href="#edit/${j.no}">Edit</a> <button class="btn danger" id="delBtn">Delete</button></div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <div class="panel">
      <h3>Job information</h3>
      <dl class="kv">
        <dt>Job no.</dt><dd>${esc(j.no)}</dd>
        <dt>Job title</dt><dd>${esc(j.title)}</dd>
        <dt>Department</dt><dd>${esc(j.department) || "—"}</dd>
        <dt>Employment type</dt><dd>${esc(j.type) || "—"}</dd>
        <dt>Salary range</dt><dd>${money(j.minSalary)} – ${money(j.maxSalary)}</dd>
        <dt>Description</dt><dd>${esc(j.description) || "—"}</dd>
      </dl>
    </div>`;

  const del = $("delBtn");
  if (del) del.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm"><b>Delete ${esc(j.title)}?</b><p>This removes the job. This cannot be undone.</p>
      <button class="btn danger" id="yes">Yes, delete</button><button class="btn btn-light" id="no">Cancel</button></div>`;
    $("no").onclick = () => $("confirmBox").innerHTML = "";
    $("yes").onclick = () => {
      jobs = jobs.filter(x => x.no !== j.no);
      save();
      location.hash = "#list";
      toast(`${j.title} was deleted.`);
    };
  };
}

let editing = null;
function showForm(j) {
  editing = j;
  $("formView").hidden = false;
  const nextNo = "J-" + String(Math.max(0, ...jobs.map(x => +x.no.slice(2))) + 1).padStart(3, "0");
  $("crumb").textContent = j ? `Human Resources › Jobs › Edit ${j.no}` : "Human Resources › Add Job";
  $("pageTitle").textContent = j ? "Edit Job" : "Add Job";
  $("formTitle").textContent = j ? "Edit Job" : "Add Job";
  $("formSub").textContent = j ? `${j.no} · ${j.title} · Update the details below.` : "Enter job details. Fields marked * are required.";
  $("fNo").value = j ? j.no : `${nextNo} (assigned automatically)`;
  $("noHint").textContent = j ? "Cannot be changed" : "Generated when you save";
  $("fTitle").value = j?.title || "";
  $("fDepartmentForm").dataset.current = j?.department || "";
  updateDepartmentOptions();
  $("fDepartmentForm").value = j?.department || "";
  $("fType").value = j?.type || "";
  $("fMinSalary").value = j?.minSalary ?? "";
  $("fMaxSalary").value = j?.maxSalary ?? "";
  $("fDesc").value = j?.description || "";
  $("fStat").value = j?.status || "Active";
  $("jobForm").dataset.next = nextNo;
  ["titleErr", "departmentErr", "typeErr", "salaryErr", "summary"].forEach(id => $(id).textContent = "");
}

$("jobForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = $("fTitle").value.trim();
  const department = $("fDepartmentForm").value;
  const type = $("fType").value;
  const minSalary = $("fMinSalary").value === "" ? null : Number($("fMinSalary").value);
  const maxSalary = $("fMaxSalary").value === "" ? null : Number($("fMaxSalary").value);

  $("titleErr").textContent = title ? "" : "Job title is required.";
  $("departmentErr").textContent = department ? "" : "Choose a department.";
  $("typeErr").textContent = type ? "" : "Choose an employment type.";
  $("salaryErr").textContent =
    (minSalary !== null && minSalary < 0) || (maxSalary !== null && maxSalary < 0)
      ? "Salary values cannot be negative."
      : minSalary !== null && maxSalary !== null && maxSalary < minSalary
        ? "Maximum salary must be greater than or equal to minimum salary."
        : "";

  const count = (!title ? 1 : 0) + (!department ? 1 : 0) + (!type ? 1 : 0) +
    ($("salaryErr").textContent ? 1 : 0);
  $("summary").textContent = count ? `Please fix ${count} field${count > 1 ? "s" : ""} before saving.` : "";
  if (count) return;

  const duplicate = jobs.find(j => j.title.toLowerCase() === title.toLowerCase() && j.department === department && j !== editing);
  if (duplicate) {
    $("titleErr").textContent = `This job title is already used in ${department} by ${duplicate.no}.`;
    $("summary").textContent = "Please fix 1 field before saving.";
    return;
  }

  const data = {
    title,
    department,
    type,
    minSalary,
    maxSalary,
    description: $("fDesc").value.trim(),
    status: $("fStat").value,
  };
  if (editing) Object.assign(editing, data);
  else jobs.push({ no: $("jobForm").dataset.next, created: new Date().toISOString().slice(0, 10), ...data });

  save();
  location.hash = "#list";
  toast(editing ? `${title} was updated.` : `${title} was added.`);
});

route();
