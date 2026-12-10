// ---------- Data: the six modules shown on the landing page and dashboard ----------
const MODULES = [
  { icon: "👥", name: "Customers", desc: "Contacts & payment terms" },
  { icon: "📦", name: "Products", desc: "Catalogue & price history" },
  { icon: "🏢", name: "Departments", desc: "Departments & job positions" },
  { icon: "🛒", name: "Sales", desc: "Transactions & payments" },
  { icon: "📊", name: "Reports", desc: "Seven read-only reports" },
  { icon: "🛡️", name: "User Management", desc: "Accounts, roles & rights" },
];

function renderModules(containerId) {
  document.getElementById(containerId).innerHTML = MODULES.map(m =>
    `<div class="mod"><div class="ico">${m.icon}</div><b>${m.name}</b><small>${m.desc}</small></div>`
  ).join("");
}
renderModules("moduleGridPreview");
renderModules("moduleGrid");

// the Customers card opens the Customers module (other modules come later)
document.querySelectorAll("#moduleGrid .mod").forEach(card => {
  const name = card.querySelector("b").textContent;
  if (name === "Customers") card.addEventListener("click", () => { location.href = "customers.html"; });
  if (name === "Products") card.addEventListener("click", () => { location.href = "products.html"; });
  if (name === "Departments") card.addEventListener("click", () => { location.href = "departments.html"; });
  if (name === "Sales") card.addEventListener("click", () => { location.href = "sales.html"; });
});

// ---------- Simple "router": show the section that matches the URL hash ----------
const VIEWS = ["home", "signin", "register", "reset", "sent", "update-password", "dashboard"];
let authReady = false;

function showView() {
  if (!authReady) return;
  let name = location.hash.replace("#", "") || "home";
  if (!VIEWS.includes(name)) name = "home";
  if (name === "dashboard" && !getStoredProfile()) {
    location.hash = "#signin";
    name = "signin";
  }
  VIEWS.forEach(v => document.getElementById(v).classList.toggle("active", v === name));
  if (name === "dashboard") fillDashboard();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", showView);
window.addEventListener("load", restoreSession, { once: true });

// ---------- Helpers ----------
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function getStoredProfile() {
  const saved = sessionStorage.getItem("hopeUser") || localStorage.getItem("hopeUser");
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error("Stored Hope ERP profile is invalid.", error);
    clearStoredProfile();
    return null;
  }
}

function clearStoredProfile() {
  sessionStorage.removeItem("hopeUser");
  localStorage.removeItem("hopeUser");
}

function storeProfile(profile) {
  const remember = localStorage.getItem("hopeAuthRemember") === "true";
  const store = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem("hopeUser");
  store.setItem("hopeUser", JSON.stringify(profile));
}

function setAuthError(message) {
  const element = document.getElementById("authError");
  if (element) element.textContent = message || "";
}

async function restoreSession() {
  let client;
  try {
    client = await HopeSupabase.getClient();
    client.auth.onAuthStateChange(event => {
      if (event === "PASSWORD_RECOVERY") location.hash = "#update-password";
    });
    const { data, error } = await client.auth.getSession();
    if (error) throw new Error(error.message);
    if (!data.session) {
      clearStoredProfile();
      if (location.hash === "#dashboard") location.hash = "#signin";
    } else {
      storeProfile(await HopeSupabase.getAppProfile());
      if (["", "#signin", "#register"].includes(location.hash)) location.hash = "#dashboard";
    }
  } catch (error) {
    clearStoredProfile();
    if (client) {
      const { error: signOutError } = await client.auth.signOut({ scope: "local" });
      if (signOutError) console.error("Could not clear the invalid Supabase session.", signOutError);
    }
    setAuthError(error.message || "Unable to verify your Supabase session.");
    if (location.hash === "#dashboard") location.hash = "#signin";
  } finally {
    authReady = true;
    showView();
  }
}

function setError(inputId, errId, message) {
  const input = document.getElementById(inputId);
  const err = document.getElementById(errId);
  err.textContent = message || "";
  input.classList.toggle("invalid", Boolean(message));
  return !message;
}

// show / hide password (the eye buttons)
document.querySelectorAll(".eye").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    btn.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
  });
});

// ---------- Sign in ----------
document.getElementById("signinForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("siEmail").value.trim();
  const pass = document.getElementById("siPass").value;
  const a = setError("siEmail", "siEmailErr", emailOk(email) ? "" : "Enter a valid email address");
  const b = setError("siPass", "siPassErr", pass ? "" : "Enter your password");
  if (!authReady) {
    setAuthError("Please wait while Supabase checks the session.");
    return;
  }
  if (a && b) submitSignIn(email, pass);
});

async function submitSignIn(email, password) {
  const submitButton = document.querySelector("#signinForm button[type=submit]");
  submitButton.disabled = true;
  setAuthError("");
  try {
    HopeSupabase.rememberSession(document.getElementById("remember").checked);
    const client = await HopeSupabase.getClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);

    let profile;
    try {
      profile = await HopeSupabase.getAppProfile();
    } catch (error) {
      try {
        await HopeSupabase.signOut();
      } catch (signOutError) {
        console.error("Could not clear the Supabase session after profile lookup failed.", signOutError);
      }
      throw error;
    }

    storeProfile(profile);
    location.hash = "#dashboard";
    showView();
  } catch (error) {
    setAuthError(error.message || "Unable to sign in. Please try again.");
  } finally {
    submitButton.disabled = false;
  }
}

// ---------- Reset password ----------
document.getElementById("resetForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("rsEmail").value.trim();
  if (!setError("rsEmail", "rsErr", emailOk(email) ? "" : "Enter a valid email address")) return;
  const submitButton = document.querySelector("#resetForm button[type=submit]");
  submitButton.disabled = true;
  document.getElementById("rsErr").textContent = "";
  const redirectTo = `${location.origin}${location.pathname}#update-password`;
  HopeSupabase.getClient()
    .then(client => client.auth.resetPasswordForEmail(email, { redirectTo }))
    .then(({ error }) => {
      if (error) throw new Error(error.message);
      document.getElementById("sentEmail").textContent = email;
      location.hash = "#sent";
    })
    .catch(error => {
      document.getElementById("rsErr").textContent =
        error.message || "Unable to send a password reset email.";
    })
    .finally(() => { submitButton.disabled = false; });
});

document.getElementById("updatePasswordForm").addEventListener("submit", async event => {
  event.preventDefault();
  const password = document.getElementById("upPassword").value;
  const confirmation = document.getElementById("upConfirm").value;
  const errorElement = document.getElementById("updatePasswordError");
  errorElement.textContent = password.length >= 8
    ? password === confirmation ? "" : "Passwords do not match."
    : "Password must be at least 8 characters.";
  if (errorElement.textContent) return;

  const submitButton = document.querySelector("#updatePasswordForm button[type=submit]");
  submitButton.disabled = true;
  try {
    const client = await HopeSupabase.getClient();
    const { error } = await client.auth.updateUser({ password });
    if (error) throw new Error(error.message);
    location.hash = "#dashboard";
  } catch (error) {
    errorElement.textContent = error.message || "Unable to update your password.";
  } finally {
    submitButton.disabled = false;
  }
});

// ---------- Dashboard ----------
function fillDashboard() {
  const user = getStoredProfile();
  if (!user) {
    location.hash = "#signin";
    return;
  }
  document.getElementById("dashRole").textContent = user.role;
  document.getElementById("dashName").textContent = user.name;
  document.getElementById("dashWelcome").textContent = `Welcome back, ${user.name.split(" ")[0]}!`;
  const auditLink = document.getElementById("auditDashboardLink");
  if (auditLink) {
    auditLink.style.display =
      String(user.role).trim().toLowerCase() === "superadmin" ? "inline-block" : "none";
  }
}

document.getElementById("signOut").addEventListener("click", async () => {
  const button = document.getElementById("signOut");
  button.disabled = true;
  try {
    await HopeSupabase.signOut();
    clearStoredProfile();
    location.hash = "#signin";
  } catch (error) {
    setAuthError(error.message);
  } finally {
    button.disabled = false;
  }
});
