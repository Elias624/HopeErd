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

const SEED = [
  { no: "E-001", firstName: "John", lastName: "Smith", gender: "M", birthDate: "1985-02-20", hireDate: "2010-05-11", separationDate: "" },
  { no: "E-002", firstName: "Jane", lastName: "Smith", gender: "F", birthDate: "1990-05-16", hireDate: "2010-05-11", separationDate: "" },
  { no: "E-003", firstName: "Don", lastName: "King", gender: "M", birthDate: "1986-02-14", hireDate: "2010-06-23", separationDate: "" },
  { no: "E-004", firstName: "Floyd", lastName: "Jenskin", gender: "M", birthDate: "1990-02-20", hireDate: "2010-05-30", separationDate: "" },
  { no: "E-005", firstName: "Maggie", lastName: "Zulueta", gender: "F", birthDate: "1990-08-03", hireDate: "2010-07-05", separationDate: "2011-03-30" },
];

let employees;
try {
  const saved = JSON.parse(localStorage.getItem("hopeEmployees") || "null");
  employees = Array.isArray(saved) ? saved : SEED;
} catch {
  employees = SEED;
}

const save = () => {
  try { localStorage.setItem("hopeEmployees", JSON.stringify(employees)); } catch {}
};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const statusOf = employee => employee.separationDate ? "Inactive" : "Active";
const toast = message => {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 3500);
};

function nextEmployeeNo() {
  const maxNo = Math.max(0, ...employees.map(employee => Number(employee.no.slice(2)) || 0));
  return `E-${String(maxNo + 1).padStart(3, "0")}`;
}

function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(view => $(view).hidden = true);
  const employee = employees.find(item => item.no === id);
  if ((page === "add" || page === "edit") && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can add or edit employees.");
    return;
  }
  if (page === "view" && employee) showDetail(employee);
  else if (page === "add") showForm(null);
  else if (page === "edit" && employee) showForm(employee);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Human Resources";
  $("pageTitle").textContent = "Employees";

  const query = $("q").value.trim().toLowerCase();
  const status = $("fStatus").value;
  const sort = $("fSort").value;
  let list = employees.filter(employee =>
    (isAdmin ? status === "All" || statusOf(employee) === status : statusOf(employee) === "Active") &&
    (!query || [employee.no, employee.firstName, employee.lastName].some(value => String(value).toLowerCase().includes(query))));

  list.sort((a, b) => sort === "za"
    ? `${b.lastName} ${b.firstName}`.localeCompare(`${a.lastName} ${a.firstName}`)
    : sort === "no"
      ? a.no.localeCompare(b.no)
      : sort === "hire"
        ? b.hireDate.localeCompare(a.hireDate)
        : `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));

  $("rows").innerHTML = list.map(employee => {
    const status = statusOf(employee);
    return `<tr>
      <td>${esc(employee.no)}</td>
      <td><b>${esc(employee.firstName)} ${esc(employee.lastName)}</b></td>
      <td>${employee.gender === "M" ? "Male" : employee.gender === "F" ? "Female" : "—"}</td>
      <td>${esc(employee.hireDate) || "—"}</td>
      <td><span class="tag ${status}">${status}</span></td>
      <td><a class="btn btn-light sm" href="#view/${encodeURIComponent(employee.no)}">View</a>
        ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(employee.no)}">Edit</a>` : ""}</td>
    </tr>`;
  }).join("");

  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = query ? `No employees match “${query}”` : "No employees found";
  $("totalCount").textContent = employees.length;
  $("countText").textContent = `Showing ${list.length} of ${employees.length} employees`;
  $("clear").hidden = !(query || status !== "All");
}

["q", "fStatus", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fStatus").value = "All";
  $("fSort").value = "az";
  showList();
};

function showDetail(employee) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Employees › ${employee.no}`;
  $("pageTitle").textContent = "Employee Details";
  const status = statusOf(employee);
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to employees</a>
    <div class="head">
      <div><h2>${esc(employee.firstName)} ${esc(employee.lastName)} <span class="tag ${status}">${status}</span></h2>
      <p class="sub">${esc(employee.no)} · Hired ${esc(employee.hireDate)}</p></div>
      ${isAdmin ? `<div><a class="btn btn-light" href="#edit/${encodeURIComponent(employee.no)}">Edit</a> <button class="btn danger" id="deleteEmployee">Delete</button></div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <div class="panel">
      <h3>Employee information</h3>
      <dl class="kv">
        <dt>Employee no.</dt><dd>${esc(employee.no)}</dd>
        <dt>First name</dt><dd>${esc(employee.firstName)}</dd>
        <dt>Last name</dt><dd>${esc(employee.lastName)}</dd>
        <dt>Gender</dt><dd>${employee.gender === "M" ? "Male" : employee.gender === "F" ? "Female" : "—"}</dd>
        <dt>Birth date</dt><dd>${esc(employee.birthDate) || "—"}</dd>
        <dt>Hire date</dt><dd>${esc(employee.hireDate) || "—"}</dd>
        <dt>Separation date</dt><dd>${esc(employee.separationDate) || "—"}</dd>
      </dl>
    </div>`;

  const deleteButton = $("deleteEmployee");
  if (deleteButton) deleteButton.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm"><b>Delete ${esc(employee.firstName)} ${esc(employee.lastName)}?</b><p>This removes the employee from this prototype list.</p>
      <button class="btn danger" id="confirmDelete">Yes, delete</button><button class="btn btn-light" id="cancelDelete">Cancel</button></div>`;
    $("cancelDelete").onclick = () => $("confirmBox").innerHTML = "";
    $("confirmDelete").onclick = () => {
      employees = employees.filter(item => item.no !== employee.no);
      save();
      location.hash = "#list";
      toast(`${employee.firstName} ${employee.lastName} was deleted.`);
    };
  };
}

let editing = null;
function showForm(employee) {
  editing = employee;
  $("formView").hidden = false;
  $("crumb").textContent = employee ? `Employees › Edit ${employee.no}` : "Employees › Add Employee";
  $("pageTitle").textContent = employee ? "Edit Employee" : "Add Employee";
  $("formTitle").textContent = employee ? "Edit Employee" : "Add Employee";
  $("formSub").textContent = employee ? `${employee.no} · Update the details below.` : "Enter employee details. Fields marked * are required.";
  $("fNo").value = employee ? employee.no : nextEmployeeNo();
  $("noHint").textContent = employee ? "Cannot be changed" : "Auto-generated and incremented on save";
  $("fFirst").value = employee?.firstName || "";
  $("fLast").value = employee?.lastName || "";
  $("fGender").value = employee?.gender || "";
  $("fBirth").value = employee?.birthDate || "";
  $("fHire").value = employee?.hireDate || "";
  $("fSeparation").value = employee?.separationDate || "";
  ["firstErr", "lastErr", "hireErr", "summary"].forEach(id => $(id).textContent = "");
  $("fFirst").focus();
}

$("employeeForm").addEventListener("submit", event => {
  event.preventDefault();
  const firstName = $("fFirst").value.trim();
  const lastName = $("fLast").value.trim();
  const hireDate = $("fHire").value;
  $("firstErr").textContent = firstName ? "" : "First name is required.";
  $("lastErr").textContent = lastName ? "" : "Last name is required.";
  $("hireErr").textContent = hireDate ? "" : "Hire date is required.";
  const missing = [firstName, lastName, hireDate].filter(value => !value).length;
  $("summary").textContent = missing ? `Please fix ${missing} required field${missing === 1 ? "" : "s"} before saving.` : "";
  if (missing) return;

  const duplicate = employees.find(item =>
    item !== editing &&
    item.firstName.toLowerCase() === firstName.toLowerCase() &&
    item.lastName.toLowerCase() === lastName.toLowerCase());
  if (duplicate) {
    $("firstErr").textContent = `An employee with this name already exists (${duplicate.no}).`;
    $("summary").textContent = "Please fix 1 field before saving.";
    return;
  }

  const data = {
    firstName,
    lastName,
    gender: $("fGender").value,
    birthDate: $("fBirth").value,
    hireDate,
    separationDate: $("fSeparation").value,
  };
  if (editing) Object.assign(editing, data);
  else employees.push({ no: nextEmployeeNo(), ...data });
  save();
  location.hash = "#list";
  toast(editing ? `${firstName} ${lastName} was updated.` : `${firstName} ${lastName} was added.`);
});

route();
