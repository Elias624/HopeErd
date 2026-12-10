const user = JSON.parse(sessionStorage.getItem("hopeUser") || localStorage.getItem("hopeUser") || "null");
if (!user) location.href = "index.html#signin";
const isAdmin = user && (user.role === "Admin" || user.role === "Superadmin");

document.getElementById("role").textContent = user ? user.role : "";
document.getElementById("uname").textContent = user ? user.name : "";
document.getElementById("out").onclick = () =>
  HopeSupabase.signOutAndRedirect("index.html#signin", document.getElementById("out"));
if (!isAdmin) document.querySelectorAll(".admin-only").forEach(element => { element.hidden = true; });

const JOB_COLUMNS = "jobcode,jobdesc,is_deleted,stamp";
let jobs = [];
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

function fromJobRow(row) {
  return {
    code: row.jobcode,
    description: row.jobdesc || "",
    isDeleted: Boolean(row.is_deleted),
    stamp: row.stamp || "",
  };
}

async function loadJobs() {
  dataReady = false;
  loadError = "";
  $("countText").textContent = "Loading jobs…";
  $("loadError").hidden = true;
  try {
    const client = await HopeSupabase.getClient();
    const { data, error } = await client.from("job")
      .select(JOB_COLUMNS)
      .order("jobcode");
    if (error) throw new Error(error.message);
    jobs = (data || []).map(fromJobRow);
  } catch (error) {
    jobs = [];
    loadError = `Unable to load jobs from Supabase: ${error.message || "Unknown error."}`;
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
  const job = jobs.find(item => item.code === code);
  if ((page === "add" || page === "edit") && !isAdmin) {
    location.hash = "#list";
    toast("Only Admin or Superadmin can add or edit jobs.");
    return;
  }
  if (page === "view" && job) showDetail(job);
  else if (page === "add") showForm(null);
  else if (page === "edit" && job && !job.isDeleted) showForm(job);
  else showList();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function showList() {
  $("listView").hidden = false;
  $("crumb").textContent = "Human Resources";
  $("pageTitle").textContent = "Jobs";
  $("loadError").hidden = !loadError;
  $("loadErrorText").textContent = loadError;
  $("retryJobs").onclick = loadJobs;
  if (loadError || !dataReady) {
    $("rows").innerHTML = "";
    $("empty").hidden = true;
    $("countText").textContent = dataReady ? "Jobs could not be loaded." : "Loading jobs…";
    return;
  }

  const query = $("q").value.trim().toLowerCase();
  const status = $("fStatus").value;
  const sort = $("fSort").value;
  const list = jobs.filter(job =>
    (isAdmin
      ? status === "All" || (status === "Deleted" ? job.isDeleted : !job.isDeleted)
      : !job.isDeleted) &&
    (!query || [job.code, job.description].some(value => value.toLowerCase().includes(query)))
  );
  list.sort((a, b) => sort === "za"
    ? b.description.localeCompare(a.description)
    : sort === "no" ? a.code.localeCompare(b.code) : a.description.localeCompare(b.description));

  $("rows").innerHTML = list.map(job => `<tr>
    <td>${esc(job.code)}</td>
    <td><b>${esc(job.description)}</b></td>
    <td>${job.isDeleted ? "Yes" : "No"}</td>
    <td>${esc(job.stamp || "—")}</td>
    <td>${job.isDeleted
      ? `<button class="btn btn-light sm" data-restore="${esc(job.code)}">Restore</button>`
      : `<a class="btn btn-light sm" href="#view/${encodeURIComponent(job.code)}">View</a>
        ${isAdmin ? `<a class="btn btn-light sm" href="#edit/${encodeURIComponent(job.code)}">Edit</a>` : ""}`}</td>
  </tr>`).join("");

  $("empty").hidden = list.length > 0;
  $("emptyTitle").textContent = query ? `No jobs match “${query}”` : "No jobs found";
  $("countText").textContent = `Showing ${list.length} of ${jobs.length} jobs`;
  $("clear").hidden = !(query || status !== "All");
}

["q", "fStatus", "fSort"].forEach(id => $(id).addEventListener("input", showList));
$("clear").onclick = () => {
  $("q").value = "";
  $("fStatus").value = "All";
  $("fSort").value = "az";
  showList();
};

async function updateJob(code, values, failureMessage) {
  const client = await HopeSupabase.getClient();
  const { data, error } = await client.from("job")
    .update(values)
    .eq("jobcode", code)
    .select("jobcode")
    .single();
  if (error) throw new Error(`${failureMessage}: ${error.message}`);
  if (!data) throw new Error(`${failureMessage}: no job row was updated.`);
}

$("rows").addEventListener("click", async event => {
  const button = event.target.closest("[data-restore]");
  if (!button) return;
  const job = jobs.find(item => item.code === button.dataset.restore);
  if (!job || !job.isDeleted) return;
  button.disabled = true;
  try {
    await updateJob(job.code, { is_deleted: false }, "Unable to restore job");
    await loadJobs();
    toast(`${job.description} was restored.`);
  } catch (error) {
    button.disabled = false;
    toast(error.message);
  }
});

function showDetail(job) {
  $("detailView").hidden = false;
  $("crumb").textContent = `Human Resources › Jobs › ${job.code}`;
  $("pageTitle").textContent = "Job Details";
  $("detailView").innerHTML = `
    <a class="back" href="#list">← Back to jobs</a>
    <div class="head">
      <div><h2>${esc(job.description)} <span class="tag ${job.isDeleted ? "Deleted" : "Active"}">${job.isDeleted ? "Deleted" : "Active"}</span></h2>
      <p class="sub">${esc(job.code)}</p></div>
      ${isAdmin ? `<div>${job.isDeleted
        ? `<button class="btn btn-light" id="restoreJob">Restore</button>`
        : `<a class="btn btn-light" href="#edit/${encodeURIComponent(job.code)}">Edit</a>
          <button class="btn danger" id="deleteJob">Delete</button>`}</div>` : ""}
    </div>
    <div id="confirmBox"></div>
    <p id="jobActionError" class="error" role="alert"></p>
    <div class="panel">
      <h3>Job information</h3>
      <dl class="kv">
        <dt>Job code</dt><dd>${esc(job.code)}</dd>
        <dt>Job description</dt><dd>${esc(job.description)}</dd>
        <dt>Deleted</dt><dd>${job.isDeleted ? "Yes" : "No"}</dd>
        <dt>Stamp</dt><dd>${esc(job.stamp || "—")}</dd>
      </dl>
    </div>`;

  const restore = $("restoreJob");
  if (restore) restore.onclick = async () => {
    restore.disabled = true;
    try {
      await updateJob(job.code, { is_deleted: false }, "Unable to restore job");
      await loadJobs();
      toast(`${job.description} was restored.`);
    } catch (error) {
      restore.disabled = false;
      $("jobActionError").textContent = error.message;
    }
  };

  const remove = $("deleteJob");
  if (remove) remove.onclick = () => {
    $("confirmBox").innerHTML = `<div class="confirm">
      <b>Archive ${esc(job.description)}?</b>
      <p>The job will be soft-deleted. It cannot be archived while active job-history records use it.</p>
      <button class="btn danger" id="confirmDeleteJob">Archive job</button>
      <button class="btn btn-light" id="cancelDeleteJob">Cancel</button>
    </div>`;
    $("cancelDeleteJob").onclick = () => { $("confirmBox").innerHTML = ""; };
    $("confirmDeleteJob").onclick = async event => {
      const confirmButton = event.currentTarget;
      confirmButton.disabled = true;
      try {
        await updateJob(job.code, { is_deleted: true }, "Unable to archive job");
        await loadJobs();
        location.hash = "#list";
        toast(`${job.description} was archived.`);
      } catch (error) {
        confirmButton.disabled = false;
        $("jobActionError").textContent = error.message;
      }
    };
  };
}

function showForm(job) {
  editing = job;
  $("formView").hidden = false;
  $("crumb").textContent = job
    ? `Human Resources › Jobs › Edit ${job.code}`
    : "Human Resources › Add Job";
  $("pageTitle").textContent = job ? "Edit Job" : "Add Job";
  $("formTitle").textContent = $("pageTitle").textContent;
  $("formSub").textContent = job
    ? `${job.code} · Update the job description.`
    : "Enter a job description. The job code is generated automatically.";
  $("fNo").value = job ? job.code : "Generated on save";
  $("noHint").textContent = job ? "Cannot be changed" : "Generated automatically by the database";
  $("fTitle").value = job ? job.description : "";
  $("titleErr").textContent = "";
  $("summary").textContent = "";
  $("saveError").textContent = "";
  $("jobForm").querySelector('[type="submit"]').disabled = false;
  $("fTitle").focus();
}

$("jobForm").addEventListener("submit", async event => {
  event.preventDefault();
  const description = $("fTitle").value.trim();
  $("titleErr").textContent = description ? "" : "Job description is required.";
  $("summary").textContent = description ? "" : "Please fix 1 field before saving.";
  if (!description) return;

  const duplicate = jobs.find(job =>
    job.description.toLowerCase() === description.toLowerCase() && job !== editing);
  if (duplicate) {
    $("titleErr").textContent = `Job description is already used by ${duplicate.code}.`;
    $("summary").textContent = "Please fix 1 field before saving.";
    return;
  }

  const submit = event.currentTarget.querySelector('[type="submit"]');
  submit.disabled = true;
  $("saveError").textContent = "";
  try {
    const client = await HopeSupabase.getClient();
    if (editing) {
      const { data, error } = await client.from("job")
        .update({ jobdesc: description })
        .eq("jobcode", editing.code)
        .select("jobcode")
        .single();
      if (error) throw new Error(error.message);
      if (!data) throw new Error("No job row was updated.");
    } else {
      const { data, error } = await client.from("job")
        .insert({ jobdesc: description })
        .select(JOB_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      if (!data || !data.jobcode) throw new Error("Supabase did not return the generated job code.");
    }
    await loadJobs();
    location.hash = "#list";
    toast(editing ? `${description} was updated.` : `${description} was added.`);
  } catch (error) {
    submit.disabled = false;
    $("saveError").textContent = `Unable to save job: ${error.message || "Unknown error."}`;
  }
});

loadJobs();
