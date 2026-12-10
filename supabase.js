(function (global) {
  const projectUrl = "https://ztzfrbtqelyonuehavnx.supabase.co";
  const publishableKey = "sb_publishable_Hf59baP11j0dvtBVPVd7OA_AO8ayvgI";
  const sdkUrl = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
  const rememberKey = "hopeAuthRemember";
  let clientPromise;

  function rememberSession(remember) {
    localStorage.removeItem(rememberKey);
    sessionStorage.removeItem(rememberKey);
    (remember ? localStorage : sessionStorage).setItem(rememberKey, String(Boolean(remember)));
  }

  function usePersistentStorage() {
    const sessionChoice = sessionStorage.getItem(rememberKey);
    const choice = sessionChoice === null ? localStorage.getItem(rememberKey) : sessionChoice;
    return choice === "true";
  }

  const authStorage = {
    getItem(key) {
      return sessionStorage.getItem(key) || localStorage.getItem(key);
    },
    setItem(key, value) {
      const target = usePersistentStorage() ? localStorage : sessionStorage;
      const other = target === localStorage ? sessionStorage : localStorage;
      other.removeItem(key);
      target.setItem(key, value);
    },
    removeItem(key) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    },
  };

  function getClient() {
    if (!clientPromise) {
      clientPromise = import(sdkUrl).then(({ createClient }) => {
        if (typeof createClient !== "function") {
          throw new Error("The Supabase JavaScript SDK did not provide createClient.");
        }
        return createClient(projectUrl, publishableKey, {
          auth: {
            storage: authStorage,
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        });
      });
    }
    return clientPromise;
  }

  
async function getAppProfile() {
  const client = await getClient();

  const { data: { user }, error: authError } =
    await client.auth.getUser();

  if (authError) {
    throw new Error(`Unable to verify user: ${authError.message}`);
  }

  if (!user) {
    throw new Error("No authenticated user found.");
  }

  const { data: profile, error } = await client
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error(`Unable to load profile: ${error.message}`);
  }

  if (!profile) {
    throw new Error("No Hope ERP profile found for this account.");
  }

  return {
    user_id: profile.id,
    email: user.email,
    first_name: profile.full_name || user.email,
    last_name: "",
    name: profile.full_name || user.email,
    role: profile.role,
    rights: [],
  };
}


  async function signOut() {
    const client = await getClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) {
      throw new Error(`Unable to sign out: ${error.message}`);
    }
    localStorage.removeItem("hopeUser");
    sessionStorage.removeItem("hopeUser");
    localStorage.removeItem(rememberKey);
    sessionStorage.removeItem(rememberKey);
  }

  async function signOutAndRedirect(target, button) {
    button.disabled = true;
    try {
      await signOut();
      global.location.href = target;
    } catch (error) {
      console.error("Sign out failed.", error);
      const toast = global.document.querySelector(".toast");
      if (toast) {
        toast.textContent = error.message || "Unable to sign out.";
        toast.classList.add("show");
      }
      button.disabled = false;
    }
  }

  async function checkConnection() {
    const response = await fetch(`${projectUrl}/auth/v1/health`, {
      headers: { apikey: publishableKey },
    });
    if (!response.ok) {
      throw new Error(`Supabase connection check failed: HTTP ${response.status}`);
    }
    return response.json();
  }

  async function checkTableAccess(tableName) {
    const client = await getClient();
    const { data } = await client.auth.getSession();
    const token = data.session ? data.session.access_token : publishableKey;
    const response = await fetch(
      `${projectUrl}/rest/v1/${encodeURIComponent(tableName)}?select=*&limit=0`,
      { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } }
    );
    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Supabase access check failed for "${tableName}": HTTP ${response.status} ${details}`
      );
    }
    return true;
  }

  global.HopeSupabase = {
    getClient,
    getAppProfile,
    rememberSession,
    signOut,
    signOutAndRedirect,
    checkConnection,
    checkTableAccess,
  };
})(window);
