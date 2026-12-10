const sessionUser = sessionStorage.getItem("hopeUser");
const userStorage = sessionUser ? sessionStorage : localStorage;
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const role = String(user && user.role || "").trim().toLowerCase();
const isAdmin = role === "admin" || role === "superadmin";
const rightFields = ["rights", "permissions", "permission", "permissionCodes", "permission_codes", "rightCodes", "right_codes", "userPermissions", "user_permissions"];
function hasRight(rightCode) {
  const sources = user
    ? rightFields.map(field => user[field])
    : [];
  return sources.some(source => {
    if (typeof source === "string") return source === rightCode;
    if (Array.isArray(source)) {
      return source.some(right => typeof right === "string"
        ? right === rightCode
        : right && !right.isDeleted && !right.is_deleted && [right.code, right.rightCode, right.right_code].includes(rightCode));
    }
    return Boolean(source && typeof source === "object" && (source[rightCode] === true || source[rightCode] === 1));
  });
}
if (user && role === "admin" && !rightFields.some(field => Object.prototype.hasOwnProperty.call(user, field))) {
  user.rights = ["JOBHIST_VIEW"];
  userStorage.setItem("hopeUser", JSON.stringify(user));
}
const canViewJobHistory = role === "superadmin" || hasRight("JOBHIST_VIEW");

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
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

let auditSnapshot = HopeAudit.clone(employees);
const save = () => {
  try {
    localStorage.setItem("hopeEmployees", JSON.stringify(employees));
  } catch (error) {
    HopeAudit.reportFailure("Unable to save employees in this browser.", error);
    return false;
  }
  const logged = HopeAudit.recordEmployeeChanges(auditSnapshot, employees);
  auditSnapshot = HopeAudit.clone(employees);
  return logged;
};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const statusOf = employee => employee.isDeleted ? "Deleted" : employee.separationDate ? "Inactive" : "Active";
const historyOf = employee => {
  if (!Array.isArray(employee.jobHistory)) employee.jobHistory = [];
  return employee.jobHistory;
};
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

function nextHistoryNo(employee) {
  const maxNo = Math.max(0, ...historyOf(employee).map(record => Number(String(record.id).replace(/^H-/, "")) || 0));
  return `H-${String(maxNo + 1).padStart(3, "0")}`;
}

function route() {
  const [page, id] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(view => $(view).hidden = true);
  const employee = employees.find(item => item.no === id);
  if ((page === "add" || page === "edit" || page === "restore") && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can manage employees.");
    return;
  }
  if (page === "restore" && employee && employee.isDeleted) restoreEmployee(employee);
  else if (page === "edit" && employee?.isDeleted) {
    location.hash = "#list";
    toast("Restore this employee before editing.");
  }
  else if (page === "view" && employee) showDetail(employee);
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
      <td>${esc(employee.separationDate) || "—"}</td>
      <td><span class="tag ${status}">${status}</span></td>
      <td>${employee.isDeleted && isAdmin
        ? `<button class="btn btn-light sm" data-restore="${esc(employee.no)}">Restore</button>`
        : `<a class="btn btn-light sm" href="#view/${encodeURIComponent(employee.no)}">View</a>
          ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(employee.no)}">Edit</a>` : ""}`}</td>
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
$("rows").addEventListener("click", event => {
  const button = event.target.closest("[data-restore]");
  if (!button) return;
  const employee = employees.find(item => item.no === button.dataset.restore);
  if (employee && employee.isDeleted) restoreEmployee(employee);
});

function restoreEmployee(employee) {
  employee.isDeleted = false;
  save();
  location.hash = "#list";
  showList();
  toast(`${employee.firstName} ${employee.lastName} was restored.`);
}

function renderJobHistory(employee) {
  const historyPanel = $("jobHistory");
  if (!canViewJobHistory) {
    historyPanel.hidden = false;
    historyPanel.innerHTML = `
      <div class="job-history-heading"><h3>Job Timeline</h3></div>
      <p class="sub">Job history and salary details are hidden. The View Job History right is required.</p>`;
    return;
  }
  historyPanel.hidden = false;

  const records = historyOf(employee)
    .filter(record => isAdmin || !record.isDeleted)
    .sort((a, b) =>
      String(a.effectiveDate || "").localeCompare(String(b.effectiveDate || "")) ||
      String(a.id || "").localeCompare(String(b.id || "")));
  const canManageHistory = isAdmin && canViewJobHistory && !employee.isDeleted;
  const today = new Date().toISOString().slice(0, 10);
  const currentRecord = records
    .filter(record => !record.isDeleted && record.effectiveDate <= today)
    .slice(-1)[0];

  $("jobHistory").innerHTML = `
    <div class="job-history-heading">
      <div><h3>Job Timeline</h3><p class="hint">Career changes ordered by their effective date.</p></div>
      ${canManageHistory ? `<button class="btn btn-dark" id="addHistory">+ Add Job History</button>` : ""}
    </div>
    <div id="historyFeedback"></div>
    <div id="historyFormHost"></div>
    ${records.length ? `<ol class="job-timeline" aria-label="Employee job timeline">
      ${records.map(record => {
        const stage = record.isDeleted
          ? "Deleted"
          : record.effectiveDate > today
            ? "Scheduled"
            : currentRecord && record === currentRecord ? "Current" : "Previous";
        return `<li class="job-timeline-item ${record.isDeleted ? "is-deleted" : ""}">
          <article class="job-timeline-card">
            <div class="job-timeline-meta">
              <time datetime="${esc(record.effectiveDate)}">${esc(record.effectiveDate)}</time>
              <span class="tag ${stage}">${stage}</span>
            </div>
            <span class="tag ${esc(record.changeType)}">${esc(record.changeType)}</span>
            <h4>${esc(record.jobTitle)}</h4>
            <p class="job-timeline-department">${esc(record.department)}</p>
            <p class="job-timeline-salary">Salary: $${Number(record.salary).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            ${canManageHistory ? `<div class="job-timeline-actions">
              ${record.isDeleted
                ? `<button class="btn btn-light sm" data-history-action="restore" data-history-id="${esc(record.id)}">Restore</button>`
                : `<button class="btn btn-light sm" data-history-action="edit" data-history-id="${esc(record.id)}">Edit</button>
                  <button class="btn btn-light sm" data-history-action="delete" data-history-id="${esc(record.id)}">Delete</button>`}
            </div>` : ""}
          </article>
        </li>`;
      }).join("")}
    </ol>` : `<p class="sub">No job history recorded for this employee yet.</p>`}`;

  const addButton = $("addHistory");
  if (addButton) addButton.onclick = () => showJobHistoryForm(employee, null);
  $("jobHistory").onclick = event => {
    const button = event.target.closest("[data-history-action]");
    if (!button || !canManageHistory) return;
    const record = historyOf(employee).find(item => item.id === button.dataset.historyId);
    if (!record) return;
    if (button.dataset.historyAction === "edit" && !record.isDeleted) showJobHistoryForm(employee, record);
    if (button.dataset.historyAction === "delete" && !record.isDeleted) confirmDeleteHistory(employee, record);
    if (button.dataset.historyAction === "restore" && record.isDeleted) restoreJobHistory(employee, record);
  };
}

function showJobHistoryForm(employee, record) {
  if (!isAdmin || !canViewJobHistory || employee.isDeleted) return;
  $("historyFeedback").innerHTML = "";
  $("historyFormHost").innerHTML = `
    <form class="job-history-form" id="jobHistoryForm" novalidate>
      <h4>${record ? "Edit" : "Add"} Job History</h4>
      <p class="error summary" id="historySummary"></p>
      <div class="two">
        <div>
          <label for="historyType">Change type *</label>
          <select id="historyType"><option value="">Select type</option><option value="Promotion">Promotion</option><option value="Transfer">Transfer</option></select>
          <p class="error" id="historyTypeErr"></p>
        </div>
        <div>
          <label for="historyJobTitle">Job title *</label>
          <input id="historyJobTitle" type="text" placeholder="New job title">
          <p class="error" id="historyJobTitleErr"></p>
        </div>
      </div>
      <div class="two">
        <div>
          <label for="historyDepartment">Department *</label>
          <input id="historyDepartment" type="text" placeholder="Department">
          <p class="error" id="historyDepartmentErr"></p>
        </div>
        <div>
          <label for="historyEffectiveDate">Effective date *</label>
          <input id="historyEffectiveDate" type="date" min="${esc(employee.hireDate)}">
          <p class="error" id="historyDateErr"></p>
        </div>
      </div>
      <label for="historySalary">Salary *</label>
      <input id="historySalary" type="number" min="0" step="0.01" placeholder="0.00">
      <p class="error" id="historySalaryErr"></p>
      <div class="actions">
        <button class="btn btn-dark" type="submit">Save history</button>
        <button class="btn btn-light" type="button" id="cancelHistory">Cancel</button>
      </div>
    </form>`;

  $("historyType").value = record?.changeType || "";
  $("historyJobTitle").value = record?.jobTitle || "";
  $("historyDepartment").value = record?.department || "";
  $("historyEffectiveDate").value = record?.effectiveDate || "";
  $("historySalary").value = record?.salary ?? "";
  $("cancelHistory").onclick = () => { $("historyFormHost").innerHTML = ""; };

  $("jobHistoryForm").onsubmit = event => {
    event.preventDefault();
    const changeType = $("historyType").value;
    const jobTitle = $("historyJobTitle").value.trim();
    const department = $("historyDepartment").value.trim();
    const effectiveDate = $("historyEffectiveDate").value;
    const salaryValue = $("historySalary").value;
    const salary = Number(salaryValue);
    const dateIsValid = effectiveDate && effectiveDate >= employee.hireDate;
    const salaryIsValid = salaryValue !== "" && Number.isFinite(salary) && salary >= 0;

    $("historyTypeErr").textContent = changeType ? "" : "Select promotion or transfer.";
    $("historyJobTitleErr").textContent = jobTitle ? "" : "Job title is required.";
    $("historyDepartmentErr").textContent = department ? "" : "Department is required.";
    $("historyDateErr").textContent = !effectiveDate
      ? "Effective date is required."
      : dateIsValid ? "" : "Effective date cannot be earlier than the hire date.";
    $("historySalaryErr").textContent = salaryIsValid ? "" : "Enter a salary of zero or more.";
    const duplicateDate = historyOf(employee).find(item =>
      item !== record && !item.isDeleted && item.effectiveDate === effectiveDate);
    if (duplicateDate) $("historyDateErr").textContent = "This employee already has an active history record for this date.";

    const errors = ["historyTypeErr", "historyJobTitleErr", "historyDepartmentErr", "historyDateErr", "historySalaryErr"]
      .filter(id => $(id).textContent).length;
    $("historySummary").textContent = errors ? `Please fix ${errors} field${errors === 1 ? "" : "s"} before saving.` : "";
    if (errors) return;

    const data = { changeType, jobTitle, department, effectiveDate, salary, isDeleted: false };
    if (record) Object.assign(record, data);
    else historyOf(employee).push({ id: nextHistoryNo(employee), ...data });
    save();
    showDetail(employee);
    toast(record ? "Job history was updated." : "Job history was added.");
  };
}

function confirmDeleteHistory(employee, record) {
  if (!isAdmin || !canViewJobHistory) return;
  $("historyFeedback").innerHTML = `<div class="confirm">
    <b>Delete this ${esc(record.changeType.toLowerCase())} history?</b>
    <p>This history record will be soft-deleted and can be restored later.</p>
    <button class="btn danger" id="confirmHistoryDelete">Yes, delete</button>
    <button class="btn btn-light" id="cancelHistoryDelete">Cancel</button>
  </div>`;
  $("cancelHistoryDelete").onclick = () => { $("historyFeedback").innerHTML = ""; };
  $("confirmHistoryDelete").onclick = () => {
    record.isDeleted = true;
    save();
    showDetail(employee);
    toast("Job history was deleted.");
  };
}

function restoreJobHistory(employee, record) {
  if (!isAdmin || !canViewJobHistory) return;
  const duplicateDate = historyOf(employee).find(item =>
    item !== record && !item.isDeleted && item.effectiveDate === record.effectiveDate);
  if (duplicateDate) {
    toast("Cannot restore: another active history record uses this effective date.");
    return;
  }
  record.isDeleted = false;
  save();
  showDetail(employee);
  toast("Job history was restored.");
}

function showDetail(employee) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Human Resources › Employees › ${employee.no}`;
  $("pageTitle").textContent = "Employee Profile";
  const status = statusOf(employee);
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to employees</a>
    <div class="head">
      <div><h2>${esc(employee.firstName)} ${esc(employee.lastName)} <span class="tag ${status}">${status}</span></h2>
      <p class="sub">${esc(employee.no)} · Hired ${esc(employee.hireDate)}</p></div>
      ${isAdmin ? `<div>
        ${employee.isDeleted
          ? `<button class="btn btn-light" id="restoreEmployee">Restore</button>`
          : `<a class="btn btn-light" href="#edit/${encodeURIComponent(employee.no)}">Edit</a> <button class="btn danger" id="deleteEmployee">Delete</button>`}
      </div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <div class="panel">
      <h3>Employee profile</h3>
      <dl class="kv">
        <dt>Employee no.</dt><dd>${esc(employee.no)}</dd>
        <dt>First name</dt><dd>${esc(employee.firstName)}</dd>
        <dt>Last name</dt><dd>${esc(employee.lastName)}</dd>
        <dt>Gender</dt><dd>${employee.gender === "M" ? "Male" : employee.gender === "F" ? "Female" : "—"}</dd>
        <dt>Birth date</dt><dd>${esc(employee.birthDate) || "—"}</dd>
        <dt>Hire date</dt><dd>${esc(employee.hireDate) || "—"}</dd>
        <dt>Separation date</dt><dd>${esc(employee.separationDate) || "—"}</dd>
        <dt>Record status</dt><dd>${employee.isDeleted ? "Deleted (soft delete)" : "Active record"}</dd>
      </dl>
    </div>
    <div class="panel job-history-panel" id="jobHistory"></div>`;

  renderJobHistory(employee);

  const restoreButton = $("restoreEmployee");
  if (restoreButton) restoreButton.onclick = () => restoreEmployee(employee);

  const deleteButton = $("deleteEmployee");
  if (deleteButton) deleteButton.onclick = () => {
      $("confirmBox").innerHTML = `<div class="confirm"><b>Delete ${esc(employee.firstName)} ${esc(employee.lastName)}?</b><p>This will soft-delete the employee. You can restore the record later.</p>
      <button class="btn danger" id="confirmDelete">Yes, delete</button><button class="btn btn-light" id="cancelDelete">Cancel</button></div>`;
    $("cancelDelete").onclick = () => $("confirmBox").innerHTML = "";
    $("confirmDelete").onclick = () => {
        employee.isDeleted = true;
      save();
      location.hash = "#list";
        toast(`${employee.firstName} ${employee.lastName} was soft-deleted.`);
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
  ["firstErr", "lastErr", "hireErr", "separationErr", "summary"].forEach(id => $(id).textContent = "");
  $("fFirst").focus();
}

$("employeeForm").addEventListener("submit", event => {
  event.preventDefault();
  const firstName = $("fFirst").value.trim();
  const lastName = $("fLast").value.trim();
  const hireDate = $("fHire").value;
  const separationDate = $("fSeparation").value;
  $("firstErr").textContent = firstName ? "" : "First name is required.";
  $("lastErr").textContent = lastName ? "" : "Last name is required.";
  $("hireErr").textContent = hireDate ? "" : "Hire date is required.";
  $("separationErr").textContent = separationDate && hireDate && separationDate < hireDate
    ? "Separation date cannot be earlier than the hire date."
    : "";
  const missing = [firstName, lastName, hireDate].filter(value => !value).length;
  const hasInvalidSeparation = Boolean($("separationErr").textContent);
  const issueCount = missing + (hasInvalidSeparation ? 1 : 0);
  $("summary").textContent = issueCount ? `Please fix ${issueCount} field${issueCount === 1 ? "" : "s"} before saving.` : "";
  if (issueCount) return;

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
    separationDate,
    isDeleted: false,
  };
  if (editing) Object.assign(editing, data);
  else employees.push({ no: nextEmployeeNo(), ...data });
  save();
  location.hash = "#list";
  toast(editing ? `${firstName} ${lastName} was updated.` : `${firstName} ${lastName} was added.`);
});

route();
