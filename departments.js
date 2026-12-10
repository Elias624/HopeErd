const sessionUser = sessionStorage.getItem("hopeUser");
const user = JSON.parse(sessionUser || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const role = String(user && user.role || "").trim().toLowerCase();
const isAdmin = role === "admin" || role === "superadmin";

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(element => { element.hidden = true; });

const DEPARTMENT_COLUMNS = "deptcode,deptname,is_deleted,stamp";
let departments = [];
let dataReady = false;
let loadError = "";
let editing = null;

const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
}[char]));
const toast = message => {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 3500);
};

function fromDepartmentRow(row) {
  return {
    code: row.deptcode,
    name: row.deptname || "",
    isDeleted: Boolean(row.is_deleted),
    stamp: row.stamp || "",
  };
}

async function loadDepartments() {
  dataReady = false;
  loadError = "";
  $("countText").textContent = "Loading departments…";
  $("loadError").hidden = true;
  try {
    const client = await HopeSupabase.getClient();
    const { data, error } = await client.from("department")
      .select(DEPARTMENT_COLUMNS)
      .order("deptcode");
    if (error) throw new Error(error.message);
    departments = (data || []).map(fromDepartmentRow);
  } catch (error) {
    departments = [];
    loadError = `Unable to load departments from Supabase: ${error.message || "Unknown error."}`;
  } finally {
    dataReady = true;
    route();
  }
}

function route() {
  const [page, encodedId] = (location.hash.replace("#", "") || "list").split("/");
  ["listView", "detailView", "formView"].forEach(view => { $(view).hidden = true; });
  if (!dataReady) {
    showList();
    return;
  }

  const code = encodedId ? decodeURIComponent(encodedId) : "";
  const department = departments.find(item => item.code === code);
  if ((page === "add" || page === "edit") && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can add or edit departments.");
    return;
  }
  if (page === "view" && department) showDetail(department);
  else if (page === "add") showForm(null);
  else if (page === "edit" && department && !department.isDeleted) showForm(department);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Human Resources";
  $("pageTitle").textContent = "Departments";
  $("loadError").hidden = !loadError;
  $("loadErrorText").textContent = loadError;
  $("retryDepartments").onclick = loadDepartments;
  if (loadError || !dataReady) {
    $("rows").innerHTML = "";
    $("empty").hidden = true;
    $("countText").textContent = dataReady ? "Departments could not be loaded." : "Loading departments…";
    return;
  }

  const query = $("q").value.trim().toLowerCase();
  const status = $("fStatus").value;
  const sort = $("fSort").value;
  const list = departments.filter(department =>
    (isAdmin
      ? status === "All" || (status === "Deleted" ? department.isDeleted : !department.isDeleted)
      : !department.isDeleted) &&
    (!query || [department.name, department.code].some(value => value.toLowerCase().includes(query)))
  );
  list.sort((a, b) => sort === "za"
    ? b.name.localeCompare(a.name)
    : sort === "no" ? a.code.localeCompare(b.code) : a.name.localeCompare(b.name));

  $("rows").innerHTML = list.map(department => `<tr>
    <td>${esc(department.code)}</td>
    <td><b>${esc(department.name)}</b></td>
    <td>${department.isDeleted ? "Yes" : "No"}</td>
    <td>${esc(department.stamp || "—")}</td>
    <td>${department.isDeleted
      ? `<button class="btn btn-light sm" data-restore="${esc(department.code)}">Restore</button>`
      : `<a class="btn btn-light sm" href="#view/${encodeURIComponent(department.code)}">View</a>
        ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(department.code)}">Edit</a>` : ""}`}</td>
  </tr>`).join("");

  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = query ? `No departments match “${query}”` : "No departments found";
  $("totalCount").textContent = departments.length;
  $("countText").textContent = `Showing ${list.length} of ${departments.length} departments`;
  $("clear").hidden = !(query || status !== "All");
}

["q", "fStatus", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fStatus").value = "All";
  $("fSort").value = "az";
  showList();
};

async function updateDepartment(code, values, failureMessage) {
  const client = await HopeSupabase.getClient();
  const { data, error } = await client.from("department")
    .update(values)
    .eq("deptcode", code)
    .select("deptcode")
    .single();
  if (error) throw new Error(`${failureMessage}: ${error.message}`);
  if (!data) throw new Error(`${failureMessage}: no department row was updated.`);
}

$("rows").addEventListener("click", async event => {
  const button = event.target.closest("[data-restore]");
  if (!button) return;
  const department = departments.find(item => item.code === button.dataset.restore);
  if (!department || !department.isDeleted) return;
  button.disabled = true;
  try {
    await updateDepartment(department.code, { is_deleted: false }, "Unable to restore department");
    await loadDepartments();
    toast(`${department.name} was restored.`);
  } catch (error) {
    button.disabled = false;
    toast(error.message);
  }
});

function showDetail(department) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Human Resources › Departments › ${department.code}`;
  $("pageTitle").textContent = "Department Details";
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to departments</a>
    <div class="head">
      <div><h2>${esc(department.name)} <span class="tag ${department.isDeleted ? "Deleted" : "Active"}">${department.isDeleted ? "Deleted" : "Active"}</span></h2>
      <p class="sub">${esc(department.code)}</p></div>
      ${isAdmin ? `<div>${department.isDeleted
        ? `<button class="btn btn-light" id="restoreDepartment">Restore</button>`
        : `<a class="btn btn-light" href="#edit/${encodeURIComponent(department.code)}">Edit</a>
          <button class="btn danger" id="deleteDepartment">Delete</button>`}</div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <p id="departmentActionError" class="error" role="alert"></p>
    <div class="panel">
      <h3>Department information</h3>
      <dl class="kv">
        <dt>Department code</dt><dd>${esc(department.code)}</dd>
        <dt>Department name</dt><dd>${esc(department.name)}</dd>
        <dt>Deleted</dt><dd>${department.isDeleted ? "Yes" : "No"}</dd>
        <dt>Stamp</dt><dd>${esc(department.stamp || "—")}</dd>
      </dl>
    </div>`;

  const restore = $("restoreDepartment");
  if (restore) restore.onclick = async () => {
    restore.disabled = true;
    try {
      await updateDepartment(department.code, { is_deleted: false }, "Unable to restore department");
      await loadDepartments();
      toast(`${department.name} was restored.`);
    } catch (error) {
      restore.disabled = false;
      $("departmentActionError").textContent = error.message;
    }
  };

  const remove = $("deleteDepartment");
  if (remove) remove.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm">
      <b>Archive ${esc(department.name)}?</b>
      <p>The department will be soft-deleted. It cannot be archived while active job-history records use it.</p>
      <button class="btn danger" id="confirmDeleteDepartment">Archive department</button>
      <button class="btn btn-light" id="cancelDeleteDepartment">Cancel</button>
    </div>`;
    $("cancelDeleteDepartment").onclick = () => { $("confirmBox").innerHTML = ""; };
    $("confirmDeleteDepartment").onclick = async event => {
      const confirmButton = event.currentTarget;
      confirmButton.disabled = true;
      try {
        await updateDepartment(department.code, { is_deleted: true }, "Unable to archive department");
        await loadDepartments();
        location.hash = "#list";
        toast(`${department.name} was archived.`);
      } catch (error) {
        confirmButton.disabled = false;
        $("departmentActionError").textContent = error.message;
      }
    };
  };
}

function showForm(department) {
  editing = department;
  $("formView").hidden = false;
  $("crumb").textContent = department
    ? `Human Resources › Departments › Edit ${department.code}`
    : "Human Resources › Add Department";
  $("pageTitle").textContent = department ? "Edit Department" : "Add Department";
  $("formTitle").textContent = $("pageTitle").textContent;
  $("formSub").textContent = department
    ? `${department.code} · Update the department name.`
    : "Enter a department name. The department code is generated automatically.";
  $("fNo").value = department ? department.code : "Generated on save";
  $("noHint").textContent = department ? "Cannot be changed" : "Generated automatically by the database";
  $("fName").value = department ? department.name : "";
  $("nameErr").textContent = "";
  $("summary").textContent = "";
  $("saveError").textContent = "";
  $("deptForm").querySelector('[type="submit"]').disabled = false;
  $("fName").focus();
}

$("deptForm").addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("fName").value.trim();
  $("nameErr").textContent = name ? "" : "Department name is required.";
  $("summary").textContent = name ? "" : "Please fix 1 field before saving.";
  if (!name) return;

  const duplicate = departments.find(department =>
    department.name.toLowerCase() === name.toLowerCase() && department !== editing);
  if (duplicate) {
    $("nameErr").textContent = `Department name is already used by ${duplicate.code}.`;
    $("summary").textContent = "Please fix 1 field before saving.";
    return;
  }

  const submit = event.currentTarget.querySelector('[type="submit"]');
  submit.disabled = true;
  $("saveError").textContent = "";
  try {
    const client = await HopeSupabase.getClient();
    if (editing) {
      const { data, error } = await client.from("department")
        .update({ deptname: name })
        .eq("deptcode", editing.code)
        .select("deptcode")
        .single();
      if (error) throw new Error(error.message);
      if (!data) throw new Error("No department row was updated.");
    } else {
      const { data, error } = await client.from("department")
        .insert({ deptname: name })
        .select(DEPARTMENT_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      if (!data || !data.deptcode) throw new Error("Supabase did not return the generated department code.");
    }
    await loadDepartments();
    location.hash = "#list";
    toast(editing ? `${name} was updated.` : `${name} was added.`);
  } catch (error) {
    submit.disabled = false;
    $("saveError").textContent = `Unable to save department: ${error.message || "Unknown error."}`;
  }
});

loadDepartments();
